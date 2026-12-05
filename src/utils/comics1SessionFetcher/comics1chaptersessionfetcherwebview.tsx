import Config from 'react-native-config';
const COMICS1_AUTH = Config.COMICS1_AUTH;
import { use, useCallback, useRef } from 'react';
import { ToastAndroid, View } from 'react-native';
import { WebView } from 'react-native-webview';
import deviceUserAgent from '@utils/deviceUserAgent';
import { BASE_URL, Cookie, DOMAIN } from '@utils/scrapers/comics1';
import { Comics1ChapterSessionFetcherContext } from './comics1chaptersessionfetchercontext';
export default function Comics1ChapterSessionWebView() {
  const webviewRef = useRef<WebView>(null);
  const context = use(Comics1ChapterSessionFetcherContext);
  const rejectAllPromisesCollector = useCallback(() => {
    while (context.promisesCollector.current.length > 0) {
      const val = context.promisesCollector.current.shift();
      val?.reject();
    }
    context.setIsOpen(false);
  }, [context]);
  const resolveAllPromisesCollector = useCallback(
    (session: string) => {
      while (context.promisesCollector.current.length > 0) {
        const val = context.promisesCollector.current.shift();
        val?.resolve(decodeURIComponent(session));
      }
      context.setIsOpen(false);
    },
    [context],
  );
  return (
    <View style={{ width: 300, height: 500, display: 'none' }}>
      {context.isOpen && (
        <WebView
          incognito
          cacheEnabled={false}
          domStorageEnabled={false}
          ref={webviewRef}
          userAgent={deviceUserAgent}
          source={{
            uri: `https://${DOMAIN}/one-piece-ace-story-bahasa-indonesia/chapter/001`,
            headers: {
              Cookie: Cookie + `; tokkey=${encodeURIComponent(COMICS1_AUTH)}`,
            },
          }}
          setSupportMultipleWindows={false}
          injectedJavaScriptBeforeContentLoaded={`
  (function() {
    const PREFIX = '${BASE_URL}';

    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url) {
      this._interceptedMethod = method;
      this._interceptedUrl = url;
      return originalOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function() {
      this.addEventListener('load', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'XHR',
          method: this._interceptedMethod,
          url: this._interceptedUrl,
          status: this.status
        }));
      }, {once: true});
      
      return originalSend.apply(this, arguments);
    };

    const originalFetch = window.fetch;
    window.fetch = function() {
      const arg = arguments;
      let url = typeof arg[0] === 'string' ? arg[0] : arg[0].url;
      let method = arg[1] && arg[1].method ? arg[1].method : 'GET';

      return originalFetch.apply(this, arguments).then(function(response) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'FETCH',
          method: method,
          url: url,
          status: response.status
        }));
        return response; 
      });
    };
  })();
  true;
`}
          onMessage={event => {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.url?.startsWith('/api/session')) {
              resolveAllPromisesCollector(data.url);
            }
          }}
          onError={() => {
            rejectAllPromisesCollector();
            ToastAndroid.show('Gagal mempersiapkan data untuk komik', ToastAndroid.SHORT);
          }}
        />
      )}
    </View>
  );
}
