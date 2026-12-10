/**
 * Host entry point.
 *
 * Module Federation requires an async boundary before any shared module is
 * consumed, otherwise webpack throws "Shared module is not available for eager
 * consumption". So the real app render lives in ./bootstrap and is loaded via a
 * dynamic import here.
 */
import('./bootstrap');

export {};
