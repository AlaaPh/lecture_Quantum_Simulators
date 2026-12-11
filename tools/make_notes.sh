#!/usr/bin/env bash
# Builds the students' notes: notes/exercise5_bpm.tex -> app/notes/exercise5_bpm.pdf (pdflatex, twice).
# The picture notes/start_beam.png and the code files in app/notes/ come from  python3 tools/test_notes.py --write
# Run from the repository root:  bash tools/make_notes.sh
# Needs pdflatex with tikz, siunitx, listings, tcolorbox, enumitem, titlesec, fancyhdr, caption, qrcode, lmodern.
set -euo pipefail
cd "$(dirname "$0")/../notes"
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
for pass in 1 2; do
  pdflatex -interaction=nonstopmode -halt-on-error -output-directory="$out" exercise5_bpm.tex > "$out/run.txt" \
    || { tail -40 "$out/run.txt"; echo "pdflatex stopped"; exit 1; }
done
# a line that sticks out of the page, or a reference that leads nowhere, stops the build
if grep -n "Overfull\|undefined\|multiply defined" "$out/exercise5_bpm.log"; then echo "the notes have a layout or reference fault"; exit 1; fi
mkdir -p ../app/notes
cp "$out/exercise5_bpm.pdf" ../app/notes/exercise5_bpm.pdf
grep -o "Output written on .*" "$out/exercise5_bpm.log" | sed 's/ on .*pdf (/: /; s/)\.$//'
