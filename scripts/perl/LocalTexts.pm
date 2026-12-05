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

# The Dominican Mass, as in the Saint Dominic Missal (1959), in every language:
# - its Communicantes doesn't name St Joseph: Divinum Officium's 1962 Mass reads [C-…1962], which
#   does, so those are given the text of [C-…] (Ordo/Prefationes.txt);
# - after the Gospel there is no "Laus tibi, Christe": only the priest's "Per evangelica dicta"
#   ([Laus tibi] of Ordo/Prayers.txt, which Divinum Officium adds at the end of the Gospel).
sub dominican {
  my ($rel, @lines) = @_;
  if ($rel =~ m{^missa/[^/]+/Ordo/Prefationes\.txt$}) {
    my @s = sections(@lines);
    my %body = map { ($_->[0] =~ /^\s*\[([^\]]+)\]/ ? $1 : '') => $_->[1] } @s;
    for (@s) { $_->[1] = $body{"C-$1"} if $_->[0] =~ /^\s*\[C-(\w+)1962\]/ && $body{"C-$1"}; }
    return map { ($_->[0] eq '' ? () : $_->[0]), @{ $_->[1] } } @s;
  }
  if ($rel =~ m{^missa/[^/]+/Ordo/Prayers\.txt$}) {
    my $in = 0;
    return grep {
      $in = /^\s*\[Laus tibi\]/ if /^\s*\[/;
      !($in && /^\s*R\./);
    } @lines;
  }
  # The Mass of a day of the Dominican Office (horas/…/TemporaOP) reads the same [Rule] as the
  # Office: its "Omit …" line names parts of the Office (Incipit, Lectio, Conclusion…), which the
  # Mass would take for its own sections of the same names. The Mass doesn't use it.
  if ($rel =~ m{^horas/[^/]+/TemporaOP/} && $0 =~ /missa\.pl$/) {
    my $in = 0;
    return grep {
      $in = /^\s*\[Rule\]/ if /^\s*\[/;
      !($in && /^\s*Omit\b/i);
    } @lines;
  }
  return @lines;
}

# The Cistercian Mass: its Confiteor names St Bernard after the Apostles Peter and Paul, in the
# priest's and in the ministers' (the Cistercian Missal, as kept at Mariawald), in Latin and English.
# The rest of its Order of Mass is the Roman one.
sub cistercian {
  my ($rel, @lines) = @_;
  # The Roman rubrics differ from the Cistercian ones, so none are shown: a line "!text" of several
  # words and no verse number (scripture references such as "!Ps 88:36" stay).
  @lines = grep { !(/^\s*!(?!!)\s*\S+\s+\S+\s+\S+/ && !/\d+[:,.]\s*\d/) } @lines;
  return @lines unless $rel =~ m{^missa/(Latin|English)/Ordo/(?:Ordo|Prayers)\.txt$};
  for (@lines) {
    next unless /Conf\S{1,2}teor Deo|I confess to/;
    s/(Petro et Paulo, )(?=(?:et )?\S+ Sanctis)/$1be\x{e1}to Bern\x{e1}rdo, /g;
    s/(Petrum et Paulum, )(?=(?:et )?omnes Sanctos)/$1be\x{e1}tum Bern\x{e1}rdum, /g;
    s/(Peter and Paul, )(?=(?:and )?(?:to )?all the Saints)/$1blessed Bernard, /g;
  }
  return @lines;
}

# Switches of the Dominican Order of Mass (texts/missa/<language>/Ordo/OrdoOP.txt), read by
# Divinum Officium as "!*&Name": the block that follows is left out when it answers true.
# - AgnusOP: no Agnus Dei in Masses for the Dead (they have their own) nor where the day's rules say
#   "no Agnus" (Holy Saturday);
# - IteMissaOP, IteAlleluiaOP: "Ite, missa est" with a double Alleluia where the rules say
#   "Ite missa est alleluia" (Holy Saturday; Divinum Officium adds it only in Easter week).
sub main::AgnusOP { ($main::votive // '') =~ /Defunct|C9/i || ($main::rule // '') =~ /no Agnus/i }
sub main::IteMissaOP { ($main::rule // '') =~ /Ite missa est alleluia/i }
sub main::IteAlleluiaOP { ($main::rule // '') !~ /Ite missa est alleluia/i }

# The Cistercian Mass: Divinum Officium's Mass page turns the Cistercian versions into Roman ones
# (RunTimeOptions.pm), though its Mass can follow their calendar and Breviary (Tabulae/data.txt).
# For the Mass, these names are kept.
require DivinumOfficium::RunTimeOptions;
{
  no warnings 'redefine';
  my $check = \&DivinumOfficium::RunTimeOptions::check_version;
  *DivinumOfficium::RunTimeOptions::check_version = sub {
    my ($v, $missa) = @_;
    return $v if $missa && $v && $v =~ /^Monastic Tridentinum Cisterciensis (1951|Altovadensis)$/;
    return $check->(@_);
  };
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
    @lines = dominican($rel, @lines) if $rel && ($main::version // '') =~ /Praedicatorum/;
    @lines = cistercian($rel, @lines) if $rel && ($main::version // '') =~ /Cisterciensis/ && $0 =~ /missa\.pl$/;
    # The Cistercian Mass: the texts of the Cistercian Missal where they differ from what Divinum
    # Officium gives (texts/cistercian-missal/<language>/<file>, by the file the Mass reads for
    # the day, whether in missa/ or in horas/), for the Mass only.
    if ($root && $rel && ($main::version // '') =~ /Cisterciensis/ && $0 =~ /missa\.pl$/
      && $rel =~ m{^(?:horas|missa)/([^/]+)/(.+)$} && -e "$root/cistercian-missal/$1/$2") {
      my @ours = $original->("$root/cistercian-missal/$1/$2");
      # "{Dominica}": the Sunday of the week (e.g. "Adv2-0"), for a day whose Mass is the Sunday's.
      my $sunday = ($main::dayname[0] // '') . '-0';
      s/\{Dominica\}/$sunday/g for @ours;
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
      # The Cistercian Missal's texts (see do_read): a file Divinum Officium lacks (a translation, or
      # one of the three Masses of Christmas) gets an empty file in missa/ (read by the Mass only),
      # unless it has one in missa/ or horas/.
      if ($rel =~ m{^cistercian-missal/([^/]+)/(.+)$}) {
        my ($lang, $path) = ($1, $2);
        next if -e "$www/missa/$lang/$path" || -e "$www/horas/$lang/$path" || !-d "$www/missa/$lang";
        $rel = "missa/$lang/$path";
      }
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
