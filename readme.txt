=== Southern Destinations 2026 ===

Contributors: lightspeedwp
Requires at least: 6.9
Tested up to: 6.9
Requires PHP: 7.4
Stable tag: 1.0.5
License: GNU General Public License v3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html
Tags: block-patterns, block-styles, custom-logo, custom-menu, editor-style, featured-images, full-site-editing, full-width-template, rtl-language-support, template-editing, translation-ready, wide-blocks

== Description ==

The Southern Destinations 2026 WordPress block theme — a Full Site Editing theme for Southern Destinations, a South African inbound tour operator.

The theme carries design only: theme.json tokens, block and section styles, patterns, template parts and templates. Proprietary behaviour — post types, expiration rules, WETU import, form handlers, search integration and CRM routing — lives in the companion Southern Destinations block plugin. The test applied throughout: if deactivating the theme would break it, it does not belong in the theme.

Post types for Accommodation, Destination and Tour are supplied by the LSX Tour Operator plugin; the theme provides their templates and patterns.

== Changelog ==

= 1.0.5 =
* Harness dependencies and CI actions refreshed; the npm audit is clean. Full notes are in CHANGELOG.md.

= 1.0.4 =
* The open mobile menu lines up on the left again on WordPress 7.2: the logo, the Specials link and the Call Us numbers had moved to the right. Full notes are in CHANGELOG.md.

= 1.0.3 =
* Release packaging only: a .distignore keeps tests, specs and tooling out of the release, so 1.0.2's call-us number fix can be deployed. Full notes are in CHANGELOG.md.

= 1.0.2 =
* The call-us CTAs show the New York number (+1 646-906-8113) instead of the toll-free line, at the client's request. Full notes are in CHANGELOG.md.

= 1.0.1 =
* Footer trust marks from client feedback, Trustpilot TrustBoxes, and root-relative uploads image URLs so the live site no longer loads images from the dev host. Full notes are in CHANGELOG.md.

= 1.0.0 =
* First release. Full notes are in CHANGELOG.md.

= 0.1.0 =
* Initial scaffold, derived from the LightSpeed kwv-theme-2026 block theme.
* All KWV and Ollie identity removed — namespace, text domain, brand ramp, block-style handles, commerce patterns and demo pattern library.
* Architecture retained: numeric preset token scales, `styles/**` JSON block and section styles, per-core-block lazy CSS enqueue, mtime asset cache-busting.
* Core WordPress templates plus Tour Operator template and part stubs.

== Copyright ==

Southern Destinations 2026 Theme, (C) 2026 Southern Destinations / LightSpeed.
Southern Destinations 2026 is distributed under the terms of the GNU GPL.
