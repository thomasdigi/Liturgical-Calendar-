# Our own texts for Divinum Officium (texts/ in this repository), without changing its code.
#
# Loaded into Divinum Officium's scripts by the build (PERL5OPT="-I scripts/perl -MLocalTexts",
# see scripts/localtexts.ts). Every data file Divinum Officium reads goes through
# DivinumOfficium::FileIO::do_read; this wraps it. When it reads
#   web/www/<horas|missa|Tabulae>/<path>.txt
# and texts/<horas|missa|Tabulae>/<path>.txt exists here, the two are merged section by section:
# a [Section] of ours replaces Divinum Officium's section of the same name, a new one is added,
# and a whole file of ours is used where Divinum Officium has none (a new feast, a new office).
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

1;
