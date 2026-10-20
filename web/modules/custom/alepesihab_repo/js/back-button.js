/**
 * @file
 * Handles smart back navigation for ITs and POPs.
 */

(function (Drupal) {
  'use strict';

  Drupal.behaviors.alepesihabBackButton = {
    attach: function (context) {
      const backButtons = context.querySelectorAll('[data-alepesihab-back]');
      backButtons.forEach(function (button) {
        if (button.dataset.alepesihabBackInitialized) {
          return;
        }
        button.dataset.alepesihabBackInitialized = 'true';

        button.addEventListener('click', function (e) {
          // If the user has browser history within the same site, use history.back()
          // to preserve previous scroll position, filters, and exact navigation path.
          if (window.history.length > 1 && document.referrer) {
            try {
              const referrerUrl = new URL(document.referrer);
              if (
                referrerUrl.origin === window.location.origin &&
                referrerUrl.href !== window.location.href
              ) {
                e.preventDefault();
                window.history.back();
                return;
              }
            } catch (err) {
              // Fallback to regular link navigation to button href.
            }
          }
          // Otherwise, allow default navigation to the fallback href.
        });
      });
    }
  };
})(Drupal);
