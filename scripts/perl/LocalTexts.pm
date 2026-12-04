# Our own texts for Divinum Officium (texts/ in this repository), without changing its code.
#
# Loaded into Divinum Officium's scripts by the build (PERL5OPT="-I scripts/perl -MLocalTexts",
# see scripts/localtexts.ts). Every data file Divinum Officium reads goes through
# DivinumOfficium::FileIO::do_read; this wraps it. When it reads
#   web/www/<horas|missa|Tabulae>/<path>.txt
# and texts/<horas|missa|Tabulae>/<path>.txt exists here, the two are merged section by section:
# a [Section] of ours replaces Divinum Officium's section of the same name, a new one is added,
# and a whole file of ours is used where Divinum Officium has none (a new feast, a new office;
# see the end of this file for how Divinum Officium is made to read it).
#
# LOCAL_TEXTS   the texts/ folder        DO_CGI   Divinum Officium's web/cgi-bin
# LOCAL_TEXTS_TRACE   if set, a file to which every data file read is appended (one per line)
package LocalTexts;
use strict;
use warnings;
use utf8;

BEGIN { unshift @INC, $ENV{DO_CGI} if $ENV{DO_CGI}; }
require DivinumOfficium::FileIO;

my $original = \&DivinumOfficium::FileIO::do_read;
my $root = $ENV{LOCAL_TEXTS};
my $trace = $ENV{LOCAL_TEXTS_TRACE};

# The sections of a file, in order: ([header line, [lines]], …); lines before the first header
# are kept under an empty header.
sub sections {
  my @out = (['', []]);
  for my $line (@_) {
    if ($line =~ /^\s*\[[^\]]+\]/) { push @out, [$line, []]; }
    else { push @{ $out[-1][1] }, $line; }
  }
  return @out;
}

sub merge {
  my ($theirs, $ours) = @_;
  my @t = sections(@$theirs);
  my @o = sections(@$ours);
  my %at;
  $at{ $t[$_][0] } = $_ for 0 .. $#t;
  for my $s (@o) {
    next if $s->[0] eq '' && !grep { /\S/ } @{ $s->[1] };
    if (exists $at{ $s->[0] }) { $t[ $at{ $s->[0] } ] = $s; }
    else { push @t, $s; }
  }
  return map { ($_->[0] eq '' ? () : $_->[0]), @{ $_->[1] } } @t;
}

{
  no warnings 'redefine';
  *DivinumOfficium::FileIO::do_read = sub ($) {
    my $file = shift;
    # The Dominican Mass: Divinum Officium reads every Order of Mass from Ordo/Ordo.txt (its draft
    # Ordo/OrdoOP.txt is not used, see getordinarium in missa/ordo.pl). For that Mass, read ours
    # (texts/missa/<language>/Ordo/OrdoOP.txt, else the English one, as Divinum Officium falls back).
    if ($root && ($main::version // '') =~ /Praedicatorum/ && $file =~ m{/www/missa/([^/]+)/Ordo/Ordo\.txt$}) {
      my ($ours) = grep { -s } ("$root/missa/$1/Ordo/OrdoOP.txt", "$root/missa/English/Ordo/OrdoOP.txt");
      if ($ours) {
        if ($trace && open(my $fh, '>>', $trace)) { print $fh "missa/$1/Ordo/OrdoOP.txt\n"; close $fh; }
        return $original->($ours);
      }
    }
    my @lines = $original->($file);
    my ($rel) = $file =~ m{/www/((?:horas|missa|Tabulae)/.+)$};
    if ($trace && $rel && open(my $fh, '>>', $trace)) { print $fh "$rel\n"; close $fh; }
    if ($root && $rel && -e "$root/$rel") {
      my @ours = $original->("$root/$rel");
      @lines = @lines ? merge(\@lines, \@ours) : @ours;
    }
    return @lines;
  };
}

# Divinum Officium checks that a translated file exists (-e) before reading it, and otherwise
# takes the whole file from the fallback language; Perl's file tests can't be wrapped. So for a
# file of ours that Divinum Officium lacks in that language, an empty file of the same name is
# put in its folder (never over one of its files): it is then read, through do_read above, as ours.
if ($root && $ENV{DO_CGI}) {
  my $www = "$ENV{DO_CGI}/../www";
  my @todo = ($root);
  while (my $dir = shift @todo) {
    opendir(my $dh, $dir) or next;
    for my $name (readdir $dh) {
      next if $name =~ /^\./;
      my $path = "$dir/$name";
      if (-d $path) { push @todo, $path; next; }
      next unless $name =~ /\.txt$/;
      my $rel = substr($path, length($root) + 1);
      next unless $rel =~ m{^(?:horas|missa|Tabulae)/};
      my $target = "$www/$rel";
      next if -e $target;
      my $parent = $target =~ s{/[^/]+$}{}r;
      # Only for a language Divinum Officium has (its folder of the same kind, e.g. horas/Deutsch).
      my ($langdir) = $rel =~ m{^([^/]+/[^/]+)/};
      next unless $langdir && -d "$www/$langdir";
      unless (-d $parent) { my $p = ''; for (split m{/}, $parent) { $p .= "$_/"; mkdir $p unless -d $p; } }
      if (open(my $fh, '>>', $target)) { close $fh; }
    }
    closedir $dh;
  }
}

1;
