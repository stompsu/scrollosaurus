# Polish letters of the two site fonts

`*-polish-wght-normal.woff2` hold only `ąćęłńśźżĄĆĘŁŃŚŹŻ` (ó is in the Latin files), cut from the
latin-ext files of the `@fontsource-variable/*` packages, 5.3.0, with fonttools:

```bash
pyftsubset <name>-latin-ext-wght-normal.woff2 --text='ąćęłńśźżĄĆĘŁŃŚŹŻ' --flavor=woff2 \
  --layout-features='*' --output-file=<name>-polish-wght-normal.woff2
```

Repeat this if a font package's letter shapes change. Both fonts are under the SIL Open Font License 1.1,
which allows modified versions under the same licence (`*-LICENSE.txt`); neither reserves a font name.
