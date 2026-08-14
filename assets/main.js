let song = document.querySelector('.song');

let fontSize = parseFloat(
    window.getComputedStyle(song, null).getPropertyValue('font-size')
    );
    
// const bgcol = '#edf3f1';
const bgcol = 'var(--bg-color)';
// const bgcol = '#f00';
    
let chords = document.querySelectorAll('.chord');
window.figures = [];

let FIGURES_ENABLED = true;
// FIGURES_ENABLED = false;

chords.forEach(function (e, i) {

    /* Create the figure */
    const frets = e.dataset.chord.split('').map((d) => parseInt(d, 16));
    window.frets = frets;

    // Here we get bounds of our frets. A string not played gets turned into
    // null, so we first filter out nulls.
    //
    // Not to be confused: the `null` in Math.min.apply is the context... it can
    // be literally anything since we have no need for any `this.`
    const fretMax = Math.max.apply(
        null,
        frets.filter((n) => !Number.isNaN(n))
    );
    // For the fret min, recall that 0 is an open string and does not require a
    // fret to be pressed, so we can look for just the lowest non-zero non-null.
    const fretMin = Math.min.apply(
        null,
        frets.filter(Boolean)
    );

    // Typically, we'll show four frets, but we may need to show more.
    const fretboardSpan = Math.max(4, fretMax - fretMin + 1);
    const fretboardMax = fretMax;
    let fretboardMin;

    // If our fretMax is at most 4, then we can start our fretboard at zero and
    // still show everything.
    if (fretMax <= 4) {
        fretboardMin = 0;
    }
    // Otherwise, we'll need to shift up the fretboard min to fretMin - 1 to
    // make sure we can see the fingerboard just before the lowest fret played.
    else {
        fretboardMin = fretMin - 1;
    }

    // Create the svg
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('figure');

    // We want the diagram to be seven characters wide. Six for the fretboard,
    // 0.5 on either side for the dots. Then an additional 1.5 for the labeled
    // fret if necessary.
    const ch = fontSize / 2;
    const widthFretboard = 6 * ch;
    let fretboardWidthStart = 0;
    let widthTotal = 7 * ch;
    const heightTotal = 1.5 * widthFretboard;
    const heightFretboard = heightTotal - 1.5 * ch;
    // Rather than draw the number of the min fret, we can label the first
    // fretted string (this is typically the bass note in bossa nova). I find
    // this is more helpful for myself when quickly tring to find the right
    // place on the fretboard.
    //
    // NOTE: In the event the bass note is an open string, does it make more
    // sense to label the minimum fret rather than the first fretted string?
    let doLabelFret = false;
    const frettedStrings = frets.filter(Boolean);
    const largestStringFret = frettedStrings[0];
    if (largestStringFret >= 3) {
        // Adjust diagram width accordingly
        widthTotal += 1 * ch;
        fretboardWidthStart += 1 * ch;
        
        doLabelFret = true;
    }
    svg.setAttribute('width', widthTotal);
    svg.setAttribute('height', heightTotal);
    // The -1/+1 in the viewbox is to avoid elements being cut-off at the edge
    // Essentially a viewbox shrinkage factor
    const v = 1 * ch;
    svg.setAttribute(
        'viewBox',
        `${-v} ${-v} ${widthTotal + v} ${heightTotal + v}`
    );

    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', widthTotal + v);
    rect.setAttribute('height', heightTotal + v);
    rect.setAttribute('x', -v);
    rect.setAttribute('y', -v);
    rect.setAttribute('fill', bgcol);
    rect.setAttribute('rx', 6);
    svg.appendChild(rect);

    // Draw the fretboard
    const fretboard = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'g'
    );
    fretboard.classList.add('frets');

    const startingYOffset = v;
    const startingXOffset = fretboardWidthStart;

    const fretThickness = 1.2;
    const fretSpacing = (heightFretboard - fretThickness) / fretboardSpan;
    let currYOffset = startingYOffset;
    for (let fret = fretboardMin; fret < fretboardMin + fretboardSpan + 1; fret++) {
        const fretRect = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'rect'
        );
        fretRect.setAttribute('width', widthFretboard);
        fretRect.setAttribute('height', fretThickness);
        fretRect.setAttribute('x', startingXOffset);
        fretRect.setAttribute('y', currYOffset);
        fretRect.setAttribute('fill', 'black');
        // Make the zero fret thicker
        if (fret == 0) {
            fretRect.setAttribute('height', fretThickness * 2.5);
            fretRect.setAttribute('y', currYOffset - (fretThickness * 2.5) / 2);
        }
        fretboard.appendChild(fretRect);
        currYOffset += fretSpacing;
    }

    if (doLabelFret) {
        const fretText = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'text'
        );
        fretText.setAttribute('x', -1);
        let fretOffset = largestStringFret - fretboardMin;
        fretText.setAttribute('y', startingYOffset + fretSpacing * fretOffset);
        fretText.setAttribute('text-anchor', 'middle');
        fretText.setAttribute('alignment-baseline', 'middle');
        fretText.appendChild(document.createTextNode(largestStringFret));
        fretboard.appendChild(fretText);
    }

    svg.appendChild(fretboard);

    // For each string, draw the string and the note (if any) for that string
    const strings = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    strings.classList.add('strings');

    const stringThickness = 1;
    const stringSpacing = (widthFretboard - stringThickness) / 5;
    let currXOffset = startingXOffset;
    frets.forEach((d, i) => {
        const stringRect = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'rect'
        );
        stringRect.setAttribute('width', stringThickness);
        stringRect.setAttribute('height', heightFretboard);
        stringRect.setAttribute('x', currXOffset);
        stringRect.setAttribute('y', startingYOffset);
        stringRect.setAttribute('fill', 'black');
        fretboard.appendChild(stringRect);

        if (!Number.isNaN(d)) {
            const noteCirc = document.createElementNS(
                'http://www.w3.org/2000/svg',
                'circle'
            );
            noteCirc.setAttribute('cx', currXOffset);
            noteCirc.setAttribute(
                'cy',
                startingYOffset +
                    Math.max(fretSpacing * (d - fretboardMin), 0) -
                    0.7 * ch
            );
            noteCirc.setAttribute('r', 0.5 * ch);
            noteCirc.setAttribute('stroke', 'black');
            noteCirc.setAttribute('fill', 'black');
            if (d == 0) {
                noteCirc.setAttribute('fill', bgcol);
            }
            fretboard.appendChild(noteCirc);
        }

        currXOffset += stringSpacing;
    });

    // e.insertAdjacentElement('afterbegin')
    e.appendChild(svg);

    /* Finally, add the figure to the page and keep track of it for toggling */
    window.figures.push(svg);

});

/* Handle toggling */
const button = document.querySelector('#toggle');
let showAll = true;
let currShown = null;

button.addEventListener('click', function (e) {
    e.preventDefault();
    showAll = !showAll;

    song.classList.toggle('show-on-hover', !showAll);

    figures.forEach((f) => {
        f.style.display = showAll ? 'block' : 'none';
        f.style.position = showAll ? 'static' : 'absolute';
    });

    if (showAll) {
        if (currShown) {
            currShown.classList.remove('active');
        }
        window.removeEventListener('click', handleClickShowing, true);
    } else {
        window.addEventListener('click', handleClickShowing, true);
    }

});

function handleClickShowing(event) {
    if (currShown) {
        currShown.classList.remove('active');
    }
    if (event.target.classList.contains('chord')) {
        event.target.classList.add('active');
        currShown = event.target;
    }
}
