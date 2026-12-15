/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-b1bafff1'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "7d7a22d5ee79c9c0f43f9bcfe86222ad"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f1eb7ad18cffcbe5c61ca81a4b546600"
  }, {
    "url": "pwa-192x192.png",
    "revision": "0b1b1f1c1d4e84175d91fc340f081d0e"
  }, {
    "url": "index.html",
    "revision": "648f74edbc5dfd85bf82edbaa6f418fa"
  }, {
    "url": "icon.svg",
    "revision": "d9b247fdc090f349b84168ca7c5adc27"
  }, {
    "url": "icon-maskable.svg",
    "revision": "8f50ec7c8b381c9d5a04b99d9d6bc185"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "089e2a2d5c6484abfbbc3ff116a807e8"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-Bt_V7swF.js",
    "revision": null
  }, {
    "url": "assets/index-B_8NEd6K.css",
    "revision": null
  }, {
    "url": "assets/aistudio/cineflix_streaming_film_bioskop_gratis_ala_netflix_15_480_film_9621ffe1.html",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "089e2a2d5c6484abfbbc3ff116a807e8"
  }, {
    "url": "icon.svg",
    "revision": "d9b247fdc090f349b84168ca7c5adc27"
  }, {
    "url": "pwa-192x192.png",
    "revision": "0b1b1f1c1d4e84175d91fc340f081d0e"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f1eb7ad18cffcbe5c61ca81a4b546600"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7d7a22d5ee79c9c0f43f9bcfe86222ad"
  }, {
    "url": "manifest.webmanifest",
    "revision": "5b7acf37ebafd0206e6a2942c36f24cd"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/i\.ytimg\.com\/.*/i, new workbox.StaleWhileRevalidate({
    "cacheName": "movie-thumbnails-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 250,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
