+++
title = "The Birthday Problem"
description = "How many people does it take before two of them share a birthday? Fewer than you might think."
weight = 1

[extra]
glyph = "23"
styles = ["css/birthday.css"]
scripts = ["js/birthday.js"]
+++

The birthday problem is a famous probability puzzle: how likely is it that two people in a room share a birthday?

More generally, you can ask how likely a collision is when you randomly draw <math><mi>q</mi></math> samples from <math><mi>N</mi></math> options. We write this as <math><mi>P</mi><mo stretchy="false">(</mo><mi>q</mi><mo>,</mo><mi>N</mi><mo stretchy="false">)</mo></math>. This page visualises it.

## The simulation

The first slider sets the number of options, or days, <math><mi>N</mi></math>. It defaults to 365 for obvious reasons. The second sets the number of people, or samples, <math><mi>q</mi></math>, which can't exceed <math><mi>N</mi></math>. It defaults to 23, which gives roughly a 50% chance of a collision for <math><mi>N</mi><mo>=</mo><mn>365</mn></math>.

Reset clears the graph, Update draws new samples and Super update does so 100 times.

The calendar has one square per day, coloured by how many people have their birthday on that day.

<noscript>
<p class="callout">The interactive simulation needs JavaScript.</p>
</noscript>

<div class="birthday">
<div class="birthday-sliders">
<label for="days">Days, <var>N</var></label>
<input id="days" type="range" min="1" max="500" value="365">
<output id="days-output" for="days">365</output>
<label for="people">People, <var>q</var></label>
<input id="people" type="range" min="1" max="50" value="23">
<output id="people-output" for="people">23</output>
</div>
<div class="button-row">
<button id="reset" class="button secondary small" type="button">Reset</button>
<button id="update" class="button small" type="button">Update</button>
<button id="super-update" class="button secondary small" type="button">Super update</button>
</div>
<p id="super-status" class="birthday-status">Super update is inactive.</p>
<ul class="birthday-legend" aria-label="Legend">
<li><span class="day" data-count="0"></span>0 people</li>
<li><span class="day" data-count="1"></span>1 person</li>
<li><span class="day" data-count="2"></span>2 people</li>
<li><span class="day" data-count="3"></span>3 people</li>
<li><span class="day" data-count="4"></span>4+ people</li>
</ul>
<div id="calendar" class="birthday-calendar" role="img" aria-label="Calendar"></div>
<svg id="graph" class="birthday-graph" role="img" aria-label="Graph of simulated collision chance" viewBox="0 0 360 300"></svg>
<p id="readout" class="birthday-readout" aria-live="polite"></p>
</div>

Each update samples <math><mi>q</mi></math> birthdays over <math><mi>N</mi></math> days, 100 times for every <math><mi>q</mi></math> from 1 to 50, and plots the percentage of samples with a collision. Subsequent updates are averaged into the graph; Reset or changing the number of days starts afresh.

## Bounds

The two curves in the graph bound the probability of a collision:

<math display="block"><mn>0.632</mn><mfrac><mrow><mi>q</mi><mo stretchy="false">(</mo><mi>q</mi><mo>−</mo><mn>1</mn><mo stretchy="false">)</mo></mrow><mrow><mn>2</mn><mi>N</mi></mrow></mfrac><mo>≤</mo><mi>P</mi><mo stretchy="false">(</mo><mi>q</mi><mo>,</mo><mi>N</mi><mo stretchy="false">)</mo><mo>≤</mo><mfrac><mrow><mi>q</mi><mo stretchy="false">(</mo><mi>q</mi><mo>−</mo><mn>1</mn><mo stretchy="false">)</mo></mrow><mrow><mn>2</mn><mi>N</mi></mrow></mfrac></math>

The lower bound holds for <math><mi>q</mi><mo>≤</mo><msqrt><mn>2</mn><mi>N</mi></msqrt></math>, so together they pin down the probability whenever <math><mi>q</mi></math> is small compared to <math><mi>N</mi></math>. That makes them useful in cryptography, where <math><mi>N</mi></math> is often <math><msup><mn>2</mn><mn>64</mn></msup></math> or larger.
