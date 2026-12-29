import React from 'react';
import { View, Platform, StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { radius } from '../../theme/tokens';

const YOUTUBE_ORIGIN = 'https://app-ibpmcr.vercel.app';

function buildNativeYouTubeHtml(videoId: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:100%; height:100%; background:#000; overflow:hidden; }
  iframe { width:100%; height:100%; border:0; display:block; }
</style>
</head>
<body>
  <iframe
    src="https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&modestbranding=1&fs=1&origin=${encodeURIComponent(YOUTUBE_ORIGIN)}"
    referrerpolicy="strict-origin-when-cross-origin"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
    allowfullscreen
  ></iframe>
</body>
</html>`;
}

interface YouTubeEmbedPlayerProps {
  videoId: string;
  title?: string;
  style?: ViewStyle;
}

/**
 * Player YouTube nativo 100% dentro do app (Android/iOS/Web) com fix oficial contra Erro 153.
 */
export function YouTubeEmbedPlayer({ videoId, title, style }: YouTubeEmbedPlayerProps) {
  const embedWebUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;

  return (
    <View style={[styles.wrap, style]}>
      {Platform.OS === 'web' ? (
        React.createElement('iframe', {
          key: videoId,
          src: embedWebUrl,
          style: { width: '100%', height: '100%', border: 'none' },
          allow:
            'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
          allowFullScreen: true,
          title: title || 'YouTube IBPMCR',
        })
      ) : (
        <WebView
          key={videoId}
          source={{ html: buildNativeYouTubeHtml(videoId), baseUrl: YOUTUBE_ORIGIN }}
          originWhitelist={['*']}
          style={{ flex: 1, backgroundColor: '#000' }}
          javaScriptEnabled
          domStorageEnabled
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mixedContentMode="compatibility"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
});
