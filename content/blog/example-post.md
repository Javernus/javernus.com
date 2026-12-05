+++
title = "Example post"
description = "A draft that shows what a post can contain. It only appears with zola serve --drafts."
date = 2026-12-04
draft = true

[taxonomies]
tags = ["meta", "rust"]
+++

The first paragraph is the opening of the post. Write in Markdown; the post page adds the date and reading time above the title.

## A heading

Lists, links and *emphasis* work as usual. Footnotes too.[^1]

- One point
- Another point

```rust
/// Chance that at least two of `people` share one of `days` birthdays.
pub fn collision_chance(people: u32, days: u32) -> f64 {
    let all_distinct: f64 = (0..people)
        .map(|taken| (days - taken.min(days)) as f64 / days as f64)
        .product();
    1.0 - all_distinct
}

fn main() {
    println!("{:.3}", collision_chance(23, 365));
}
```

<p class="callout">Callouts work with plain HTML in Markdown.</p>

[^1]: Footnotes collect at the bottom of the post.
