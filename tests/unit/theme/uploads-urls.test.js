/**
 * No shipped theme file names a host for an uploads URL.
 *
 * The executable form of AGENTS.md's rule that uploads URLs are root-relative
 * (`/wp-content/uploads/…`). The go-live search-replace rewrites the database
 * only, never theme files, so a full URL in a pattern, part or stylesheet
 * reaches live still pointing wherever it was written. v1.0.0 shipped 91 of
 * them on the dev host (ASD-32); nothing failed, because dev served them.
 *
 * Two checks, because each catches what the other can't: no uploads URL with
 * any host, and no mention of the dev host at all (a link or asset on dev
 * that isn't under uploads would slip past the first).
 *
 * Tests and their config are not shipped, and point at dev on purpose.
 *
 * @package SD_Theme_2026
 * @subpackage Tests
 */

import { describe, expect, it } from 'vitest';

import { list, read } from '../helpers/theme-files';

const DEV_HOST = 'southerndestinations.lightspeedwp.dev';

/**
 * Every file the theme ships that can carry a URL.
 */
const SHIPPED = [
	'functions.php',
	'theme.json',
	...list( 'inc', '.php', true ),
	...list( 'patterns', '.php' ),
	...list( 'parts', '.html' ),
	...list( 'templates', '.html' ),
	...list( 'styles', '.json', true ),
	...list( 'assets/styles', '.css', true ),
	...list( 'assets/js', '.js', true ),
];

/**
 * @param {RegExp} pattern What to look for.
 * @return {string[]} `path:line` for every match in a shipped file.
 */
function findIn( pattern ) {
	return SHIPPED.flatMap( ( file ) =>
		read( file )
			.split( '\n' )
			.flatMap( ( line, index ) =>
				pattern.test( line ) ? [ `${ file }:${ index + 1 }` ] : []
			)
	);
}

describe( 'Uploads URLs', () => {
	it( 'scans the shipped files', () => {
		expect( SHIPPED.length ).toBeGreaterThan( 50 );
	} );

	it( 'are root-relative, with no host', () => {
		expect(
			findIn( /https?:\/\/[^/\s"'()]+\/wp-content\/uploads\// )
		).toEqual( [] );
	} );

	it( 'never name the dev host', () => {
		expect(
			findIn( new RegExp( DEV_HOST.replace( /\./g, '\\.' ) ) )
		).toEqual( [] );
	} );
} );
