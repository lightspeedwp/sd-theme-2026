/**
 * Footer template part.
 *
 * @package SD_Theme_2026
 * @subpackage Tests
 */

const { test, expect } = require( '../fixtures/base.js' );
const { contrastRatio, presetColor } = require( '../utils/contrast.js' );

test.describe( 'Footer', () => {
	test.beforeEach( async ( { visit } ) => {
		await visit( '/' );
	} );

	test( 'renders and carries content @responsive', async ( { page } ) => {
		const footer = page.locator( 'footer.wp-block-template-part' );

		await expect( footer ).toBeVisible();

		const text = ( await footer.innerText() ).trim();
		expect( text.length, 'footer rendered empty' ).toBeGreaterThan( 20 );
	} );

	test( 'footer navigation links resolve', async ( { page } ) => {
		const footer = page.locator( 'footer.wp-block-template-part' );
		const links = footer.locator( 'a[href]' );

		await expect( links ).not.toHaveCount( 0 );

		const placeholders = await links.evaluateAll( ( nodes ) =>
			nodes
				.filter( ( node ) => {
					const href = ( node.getAttribute( 'href' ) || '' ).trim();
					return '' === href || '#' === href;
				} )
				.map( ( node ) => ( node.textContent || '' ).trim() )
		);

		expect(
			placeholders,
			`footer links with no destination: ${ placeholders.join( '; ' ) }`
		).toEqual( [] );
	} );
} );

/**
 * Hover colours — orange, and AA on the ground they sit on.
 *
 * axe never hovers, so a failing hover colour passes every scan in a11y/. The
 * footer shipped one: `neutral-500` over the photograph's pale band, 2.93:1.
 * These hover the links themselves and read what the browser resolved.
 *
 * Two oranges, because no single one passes on both grounds: `brand-700` on the
 * pale widget band (5.81:1 against neutral-200) and `brand-400` on the dark
 * colophon (5.75:1 against primary-600). `brand-500`, the brand orange itself,
 * fails on both — 2.92:1 and 3.96:1.
 *
 * `toHaveCSS` retries, which is what absorbs the links' 0.25s colour
 * transition.
 */
test.describe( 'Footer link hovers', () => {
	test.beforeEach( async ( { visit } ) => {
		await visit( '/' );
	} );

	test( 'widget-area links hover to brand-700', async ( { page } ) => {
		const expected = await presetColor( page, 'brand-700' );

		/**
		 * The photograph is a background image, so there is no computed colour
		 * to measure against. The links sit in its pale upper band, whose tone
		 * is the header's neutral-200; the ratio is asserted against that.
		 */
		const ground = await presetColor( page, 'neutral-200' );
		expect( contrastRatio( expected, ground ) ).toBeGreaterThanOrEqual(
			4.5
		);

		const links = page
			.locator(
				'footer.wp-block-template-part .is-style-site-footer a[href]'
			)
			.filter( { hasNot: page.locator( 'img' ) } )
			.filter( { hasText: /\S/ } );

		const textLinks = [];
		for ( const link of await links.all() ) {
			const inSocial = await link.evaluate(
				( node ) => !! node.closest( '.wp-block-social-links' )
			);
			if ( ! inSocial && ( await link.isVisible() ) ) {
				textLinks.push( link );
			}
		}

		expect(
			textLinks.length,
			'no text links found in the footer widgets'
		).toBeGreaterThan( 0 );

		for ( const link of textLinks ) {
			await link.hover();
			await expect( link ).toHaveCSS( 'color', expected );
		}
	} );

	/**
	 * The "Follow Us" labels are pinned by the section style's `css` field, so
	 * their hover is a separate rule in assets/styles/core-group.css and needs
	 * its own check.
	 */
	test( 'social labels hover to brand-700', async ( { page } ) => {
		const expected = await presetColor( page, 'brand-700' );
		const social = page.locator(
			'footer.wp-block-template-part .is-style-site-footer .wp-social-link a'
		);

		test.skip(
			0 === ( await social.count() ),
			'no labelled social links in the footer'
		);

		for ( const link of await social.all() ) {
			const label = link.locator( '.wp-block-social-link-label' );
			if ( ! ( await label.isVisible() ) ) {
				continue;
			}
			await link.hover();
			await expect( label ).toHaveCSS( 'color', expected );
		}
	} );

	test( 'colophon links hover to brand-400, AA on the colophon ground', async ( {
		page,
	} ) => {
		const expected = await presetColor( page, 'brand-400' );
		const colophon = page
			.locator(
				'footer.wp-block-template-part .is-style-footer-colophon'
			)
			.first();

		await expect( colophon ).toBeVisible();

		const ground = await colophon.evaluate(
			( node ) => getComputedStyle( node ).backgroundColor
		);
		const links = colophon.locator( 'a[href]' ).filter( { hasText: /\S/ } );

		await expect( links ).not.toHaveCount( 0 );

		for ( const link of await links.all() ) {
			await link.hover();
			await expect( link ).toHaveCSS( 'color', expected );
			const ratio = contrastRatio(
				await link.evaluate(
					( node ) => getComputedStyle( node ).color
				),
				ground
			);
			expect(
				ratio,
				`hover contrast ${ ratio.toFixed( 2 ) }:1`
			).toBeGreaterThanOrEqual( 4.5 );
		}
	} );
} );

/**
 * ASD-41 item 21.3 — the 2019 footer: four widgets (Logo, Contact Us, Follow
 * Us, Instagram linked image) and links to Privacy and Terms (G13, G14).
 */
test.describe( 'Footer widgets and legal links (2019 spec)', () => {
	test.beforeEach( async ( { page, visit } ) => {
		await page.setViewportSize( { width: 1280, height: 800 } );
		await visit( '/' );
	} );

	const FOOTER = 'footer.wp-block-template-part';

	// requirement: RQ-G13 / test-case: TC-G13-01
	test( 'has four widgets: logo, Contact Us, Follow Us and Instagram', async ( {
		page,
	} ) => {
		const footer = page.locator( FOOTER );

		await expect(
			footer.locator( 'img[src*="footer-logo"]' ),
			'no logo widget'
		).toHaveAttribute( 'alt', /Southern Destinations/ );
		await expect(
			footer
				.locator( '.wp-block-columns' )
				.first()
				.locator( '> .wp-block-column' ),
			'the widget row is not four columns'
		).toHaveCount( 4 );

		for ( const title of [ 'Contact Us', 'Follow Us', 'Instagram' ] ) {
			await expect(
				footer.getByRole( 'heading', { name: title, exact: true } ),
				`no "${ title }" widget`
			).toBeVisible();
		}
	} );

	// requirement: RQ-G13 / test-case: TC-G13-02
	test( 'Contact Us carries the phone numbers, address and email as links', async ( {
		page,
	} ) => {
		const widget = page
			.locator( FOOTER )
			.getByRole( 'heading', { name: 'Contact Us', exact: true } )
			.locator( 'xpath=..' );

		await expect(
			widget.locator( 'a[href^="tel:"]' ).first()
		).toBeVisible();
		await expect( widget.locator( 'a[href^="mailto:"]' ) ).toHaveCount( 1 );
		await expect( widget.locator( 'a[href*="maps"]' ) ).toHaveCount( 1 );
	} );

	// requirement: RQ-G13 / test-case: TC-G13-03
	test( 'Follow Us links the five social profiles', async ( { page } ) => {
		const widget = page
			.locator( FOOTER )
			.getByRole( 'heading', { name: 'Follow Us', exact: true } )
			.locator( 'xpath=..' );

		for ( const [ name, host ] of [
			[ 'Facebook', 'facebook.com' ],
			[ 'Instagram', 'instagram.com' ],
			[ 'Pinterest', 'pinterest.com' ],
			[ 'LinkedIn', 'linkedin.com' ],
			[ 'YouTube', 'youtube.com' ],
		] ) {
			await expect(
				widget.getByRole( 'link', { name } ),
				`no ${ name } link`
			).toHaveAttribute(
				'href',
				new RegExp( host.replace( '.', '\\.' ) )
			);
		}
	} );

	// requirement: RQ-G13 / test-case: TC-G13-04
	test( 'the Instagram widget is a grid of described, linked images', async ( {
		page,
	} ) => {
		const widget = page
			.locator( FOOTER )
			.getByRole( 'heading', { name: 'Instagram', exact: true } )
			.locator( 'xpath=..' );
		const links = widget.locator( 'a[href*="instagram.com"]:has(img)' );

		expect(
			await links.count(),
			'fewer than four images'
		).toBeGreaterThanOrEqual( 4 );
		for ( const alt of await links
			.locator( 'img' )
			.evaluateAll( ( imgs ) => imgs.map( ( i ) => i.alt ) ) ) {
			expect( alt.trim(), 'an Instagram image has no alt text' ).not.toBe(
				''
			);
		}
	} );

	// requirement: RQ-G14 / test-case: TC-G14-01
	test( 'links Privacy Policy and Terms & Conditions, and both pages load', async ( {
		page,
		request,
	} ) => {
		const footer = page.locator( FOOTER );

		for ( const [ name, path ] of [
			[ 'Privacy Policy', /\/privacy-policy\/?$/ ],
			[ 'Terms & Conditions', /\/terms-conditions\/?$/ ],
		] ) {
			const link = footer.getByRole( 'link', { name } );
			await expect( link, `no ${ name } link in the footer` ).toHaveCount(
				1
			);
			await expect( link ).toHaveAttribute( 'href', path );

			const status = (
				await request.get( await link.getAttribute( 'href' ) )
			).status();
			expect( status, `${ name } returns ${ status }` ).toBe( 200 );
		}
	} );
} );

/**
 * Trust marks: the We Are Africa badge and Trustpilot's TrustBox Mini under
 * the logo (ASD-41, client mockup 2026-12-03).
 *
 * The row is about 271px wide (90px badge, a spacing-30 gap, 160px TrustBox).
 * From about 1210px down to where the columns stack at 782px, the logo column
 * is narrower than that. The row shipped with `flexWrap: nowrap`, so there it
 * overflowed the column on both sides and cut the badge off at the left edge
 * of the screen, by 33px at 782px. The responsive contract's horizontal
 * overflow check could not catch it: content pushed off the left edge does
 * not make the page scroll. The row now wraps.
 *
 * No breakpoint project lands in that range (tablet is 768px, where the
 * columns have already stacked), so this drives its own widths and runs once,
 * in the desktop project.
 *
 * Trustpilot is blocked, and each TrustBox's contents are swapped for a
 * stand-in of the size the bootstrap's iframe would have, read from the box's
 * own `data-style-width` and `data-style-height`. Without the script the box
 * is only its fallback link, and the layout should not be tested against a
 * third-party script loading. The stand-in is a fixed-size child, as the
 * iframe is, not a size on the box itself: a sized flex item shrinks to fit,
 * which hides the very overflow this exists to catch.
 */
const TRUST_MARK_WIDTHS = [ 375, 768, 782, 1024, 1200, 1280, 1440 ];

/** The client approved the marks side by side at these widths. */
const TRUST_MARKS_APPROVED_SIDE_BY_SIDE = [ 1280, 1440 ];

/** Sub-pixel rounding gives a 1px edge on good layouts. */
const TRUST_MARK_SLACK = 1;

/**
 * Loads the front page with Trustpilot blocked and measures the trust marks.
 *
 * @param {import('@playwright/test').Page}    page  Page under test.
 * @param {(path: string) => Promise<unknown>} visit The `visit` fixture.
 * @return {Promise<Object>} Viewport width, row gap, the column, badge and
 *                           TrustBox rectangles, and the TrustBox's declared
 *                           width.
 */
async function measureTrustMarks( page, visit ) {
	await page.route( /trustpilot\.com/, ( route ) => route.abort() );
	await visit( '/' );

	const badge = page.locator(
		'footer.wp-block-template-part img[alt*="We Are Africa"]'
	);
	await expect( badge, 'no We Are Africa badge' ).toHaveCount( 1 );

	return badge.evaluate( ( img ) => {
		for ( const box of document.querySelectorAll(
			'footer .trustpilot-widget'
		) ) {
			const frame = document.createElement( 'div' );
			frame.style.width = box.dataset.styleWidth;
			frame.style.height = box.dataset.styleHeight;
			box.replaceChildren( frame );
		}

		const row = img.closest( 'figure' ).parentElement;
		const trustBox = row.querySelector( '.trustpilot-widget' );
		const rect = ( el ) => {
			const { left, right, top, bottom, width } =
				el.getBoundingClientRect();
			return { left, right, top, bottom, width };
		};

		return {
			viewport: document.documentElement.clientWidth,
			gap: parseFloat( getComputedStyle( row ).columnGap ) || 0,
			column: rect( img.closest( '.wp-block-column' ) ),
			badge: rect( img ),
			trustBox: trustBox ? rect( trustBox ) : null,
			trustBoxWidth: trustBox
				? parseFloat( trustBox.dataset.styleWidth )
				: 0,
		};
	} );
}

/**
 * Whether the column is wide enough for the badge and TrustBox on one row.
 *
 * @param {Object} layout From measureTrustMarks().
 * @return {boolean} True when the row fits.
 */
function trustMarksFit( layout ) {
	const { column, badge, trustBoxWidth, gap } = layout;
	return column.width + TRUST_MARK_SLACK >= badge.width + gap + trustBoxWidth;
}

/**
 * How the two marks are arranged.
 *
 * @param {Object} layout From measureTrustMarks().
 * @return {string} 'side by side', 'stacked' or a description of neither.
 */
function trustMarkArrangement( layout ) {
	const { badge: b, trustBox: t } = layout;
	const sameRow = Math.abs( b.top - t.top ) < t.bottom - t.top;

	if ( sameRow && b.right <= t.left + TRUST_MARK_SLACK ) {
		return 'side by side';
	}

	const centred =
		Math.abs( ( b.left + b.right ) / 2 - ( t.left + t.right ) / 2 ) <= 2;
	if ( b.bottom <= t.top + TRUST_MARK_SLACK && centred ) {
		return 'stacked';
	}

	return 'neither side by side nor stacked and centred';
}

/**
 * Everything wrong with the trust marks' layout.
 *
 * @param {Object} layout From measureTrustMarks().
 * @return {string[]} One line per problem; empty when the layout is right.
 */
function trustMarkProblems( layout ) {
	if ( ! layout.trustBox ) {
		return [ 'no TrustBox in the trust-mark row' ];
	}

	const problems = [];
	const { column, viewport } = layout;

	for ( const [ name, box ] of [
		[ 'badge', layout.badge ],
		[ 'TrustBox', layout.trustBox ],
	] ) {
		if ( box.left < column.left - TRUST_MARK_SLACK ) {
			problems.push(
				`the ${ name } runs off the left of the logo column`
			);
		}
		if ( box.right > column.right + TRUST_MARK_SLACK ) {
			problems.push(
				`the ${ name } runs off the right of the logo column`
			);
		}
		if ( box.left < 0 || box.right > viewport + TRUST_MARK_SLACK ) {
			problems.push(
				`the ${ name } is cut off at the edge of the screen`
			);
		}
	}

	const expected = trustMarksFit( layout ) ? 'side by side' : 'stacked';
	const actual = trustMarkArrangement( layout );
	if ( actual !== expected ) {
		problems.push( `expected the marks ${ expected }, found ${ actual }` );
	}

	return problems;
}

test.describe( 'Footer trust marks', () => {
	for ( const width of TRUST_MARK_WIDTHS ) {
		test.describe( `at ${ width }px`, () => {
			test.use( { viewport: { width, height: 900 } } );

			test( 'stay inside the logo column, side by side or stacked', async ( {
				page,
				visit,
			} ) => {
				const layout = await measureTrustMarks( page, visit );

				expect( trustMarkProblems( layout ) ).toEqual( [] );
			} );

			if ( TRUST_MARKS_APPROVED_SIDE_BY_SIDE.includes( width ) ) {
				test( 'sit side by side, as the client approved', async ( {
					page,
					visit,
				} ) => {
					const layout = await measureTrustMarks( page, visit );

					expect( trustMarkArrangement( layout ) ).toBe(
						'side by side'
					);
				} );
			}
		} );
	}
} );
