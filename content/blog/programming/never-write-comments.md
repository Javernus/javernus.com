+++
title = "Never Write Comments"
description = "Comments are often an excuse for inadequate code."
date = 2026-12-19

[taxonomies]
tags = ["programming"]
+++

Perhaps the first thing they teach during your first programming course will be to write qualitative comments about what your code does. Through active effort, you make sure anybody returning to your code will be able to understand what is happening. Except, comments rarely achieve this goal.

I do not like writing comments. If somebody needs to add comments to make a section of code understandable, I feel that code is often inadequate. There are exceptions when comments **do** make sense, but it is a balance. Comments add maintenance, and there is no proof that they are correct. So why write them at all?

## Why We Teach Writing Comments

The general idea behind writing comments is that it requires you to understand what is going on, verbalise it in a relatively concise manner, and thus provide helpful pointers to anybody who might revisit your code in the future.

Arguably, this is a good idea. Often when you are writing a piece of code, you are not 100% sure yet how it will end up, and you will end up refactoring code, adding new bits and removing old bits. Knowing why something is there when you're three iterations in could help avoid a bug you've already encountered and dealt with.

## Why Comments Are Still Bad

Comments can be great tools to remember why things are done in a certain way while iterating and working on a piece of code. This does not mean they are valuable enough to keep around, nor that they have a reason to stay when you are done.

Comments often have a tendency to become neglected, to be outdated when somebody quickly comes in and fixes an issue, or to be incorrect from the get-go. In any codebase except those with the most meticulously maintained comments, there is a non-zero chance that a comment will be incorrect. When this happens often enough, people start ignoring them outright.

Comments also open an avenue of laxness. They allow you put the responsibility of inadequate code on the next person. This is not always avoidable (deadlines approaching, a critical bug needs a quick patch), but we should not treat exceptional cases as a basis for allowing comments.

For these reasons, we should be responsible enough to clean up our code before we leave it for the next piece of code. This includes reducing the comments to only those which come about through exceptional circumstances.

## What is the alternative?

Consider what comments are: commentary on code. Their primary necessity arises when the code is not clear enough to understand on its own. While there are legitimate cases in which this can happen (see the next section), the first step should always be improving the legibility of our code itself.

1. Make your variable and function names comprehensible;
2. Write better error handling;
3. Avoid crossing abstraction levels within a function;
4. Keep a logical (and perhaps documented) structure of modules within your code;
5. Enforce assumptions where possible, e.g. within types.

Having comprehensible and self-explanatory naming makes the code itself read like a comment, because everything explains what it is or does. Better error handling also explains what it does and its context should answer why, rather than e.g. propagating errors without extra thought or mapping it all to a single value.

Another one, which relates to value-oriented programming, is keeping functions within a given abstraction level. It allows you to utilise more abstraction-specific functions and terminology, which reduces cognitive load on the programmer, thus reducing the need for comments. I will write a post on value-oriented programming at some point.

When you keep the module structure of your code (i.e. your directory structure and file naming) logical, namespacing helps provide clarity on what certain functions are and do (e.g. in rust with `use axum::routing::get` being a HTTP router that accepts a GET request).

Finally, enforcing assumptions and constraints where possible reduces the documentation required to be written (though documentation itself does fall under the exceptions). When you have a choice between a `u64` and an `i64` and your requirement is a non-negative number, `u64` is the obvious choice. When you have three possible options, define an enum rather than two booleans with one combination being invalid.

By writing qualitatively better code, comments become less of a necessity.

## Exceptions to the Rule

Every rule with any practical use has its exceptions, as does "Never write comments". A handful have been mentioned already.

- Documentation;
- Algorithms;
- Quick patches with the intent of later improvement;
- Weird business logic.

Documentation should be written, most importantly for externally facing APIs and/or functionality. This allows your users to work with your product more effectively. This will also often include _unavoidable_ or _necessary_ assumptions made about e.g. the input or output of the function.

Algorithms are another exception to the rule: algorithms can get quite complex and need an accompanying explanation on what they do and how they function. If it is a well-known algorithm, a proper function name might suffice. Otherwise, a comment could be as short as linking a paper or article on the algorithm, or an in-depth description when it is a custom algorithm.

A necessary evil is quick patches, where you do not get enough time to properly handle and polish the code, either due to a time-crunch or a bug that needs to be fixed ASAP. This can also include future work. These are a slippery slope of **later** that can easily lead to **never**, and thus should be treated with the utmost care. They are most often an exception not because of merit, but because of a forced hand.

Finally, weird business logic is something you sometimes cannot avoid. Proper documentation of what and why is the only solution to keeping your codebase explainable at this point.

## Conclusion

Comments are often a side-effect of inadequate code, and become redundant as soon as you refactor your code to reflect its meaning, through better naming, separating abstraction domains and enforcing assumptions.

Notable exceptions where comments are valid are documentation and algorithms. When encountering weird business logic, they are also unavoidable.

> All my blog posts are written by hand, not by an AI.
