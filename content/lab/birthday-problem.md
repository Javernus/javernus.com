+++
title = "The Birthday Problem"
description = "What is the probability that two people in a room share a birthday?"
weight = 1

[extra]
glyph = "23"
styles = ["css/birthday.css"]
scripts = ["js/birthday.js", "js/math.js"]
+++

The Birthday Problem[^paradox] describes the mathematics behind the probability of a collision (i.e. two people sharing a birthday) when randomly sampling $q$ samples from $N$ options. This is notated as $P(q, N)$. Let's have a look at its visualisation.

[^paradox]: The Birthday Problem is sometimes also called a paradox, but there is nothing paradoxical about the mathematics. It is just counter-intuitive.

## Visualising Birthdays

A visualisation of the Birthday Problem requires two inputs: $q$ and $N$. These, we can colloquially call the *number of people* ($q$) and the *number of days in the year* ($N$). These default to $23$ and $365$, leading to an average of approximately $50%$.

The visualisation simulates the Birthday Problem, generating birthdays for $q$ people on an (imaginary) $N$ day-year. The squares each represent a day, and its colour determines whether how many people's birthdays are on that day.

The graph is slightly different: it doesn't only simulate the percentage for the selected $q$, but for all $q \in [1,50]$. This is what the x-axis represents. The y-axis then represents the chance of having two people share a birthday.

Using the **Update** button, you can run another simulation, and the visualisation will show the average of all simulations. Using **Super Update**, $100$ simulations are executed and the graph approaches a smooth curve. The **Reset** button clears the previous runs.

<noscript>
<blockquote><p>The interactive simulation needs JavaScript.</p></blockquote>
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

## Bounds

There are two bounds highlighted in the graph: $y = \frac{q(q - 1)}{2N}$ and $y = 0.632 \frac{q(q - 1)}{2N}$. These boundaries hold when $q$ is small relative to $N$, up to around $q \le \sqrt{2N}$. This is useful in cryptography, where $N$ is usually northward of $2^{64}$.
