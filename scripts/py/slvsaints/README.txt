Scripts used on 2 Jan 2027 for the Slavonic saints' Masses (run in this order; paths point at the session scratch folder, change them):
slvday.py (cut each date heading of the scan text), slvbatch.py (pick the saints with own prayers, check each prayer; uses slvmatch.py's name tests),
slvfilter.py (drop chants and readings whose words do not fit), slvinit.py (misread first letters), then ../slvbuild.py, then slvinstall.py.
