import { memo, useMemo } from 'react';
import { Image, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Surface, Text, useTheme } from 'react-native-paper';
import appPackage from '@root/package.json';
const logo = require('@assets/img/logo.webp');
const devProfile = require('@assets/img/dev_profile.jpg');
const BORDER_ORANGE = '#E86820';
const TELEGRAM_URL = 'https://t.me/hanzdevoffc';
const SAWERIA_URL = 'https://saweria.co/hanzreally';
function About() {
  const theme = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingHorizontal: 16,
          paddingBottom: 32,
          alignItems: 'center',
        },
        logo: {
          width: 120,
          height: 120,
          marginTop: 32,
        },
        title: {
          fontWeight: 'bold',
          marginTop: 12,
          color: theme.colors.onSurface,
        },
        version: {
          color: theme.colors.primary,
          marginTop: 4,
        },
        card: {
          width: '100%',
          borderRadius: 16,
          padding: 20,
          marginTop: 28,
          backgroundColor: theme.colors.surfaceVariant,
          alignItems: 'center',
        },
        avatar: {
          width: 96,
          height: 96,
          borderRadius: 48,
          borderWidth: 2,
          borderColor: BORDER_ORANGE,
        },
        devName: {
          fontWeight: 'bold',
          marginTop: 12,
          color: theme.colors.onSurface,
        },
        devLabel: {
          color: theme.colors.onSurfaceVariant,
          marginTop: 2,
        },
        description: {
          textAlign: 'center',
          color: theme.colors.onSurfaceVariant,
          marginTop: 16,
          lineHeight: 20,
        },
        buttons: {
          width: '100%',
          marginTop: 28,
          gap: 12,
        },
        outlineButton: {
          borderColor: BORDER_ORANGE,
          borderWidth: 1.5,
          borderRadius: 12,
        },
        outlineLabel: {
          color: BORDER_ORANGE,
        },
        footer: {
          marginTop: 28,
          color: theme.colors.outline,
        },
      }),
    [theme],
  );
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={logo} style={styles.logo} resizeMode="contain" />
      <Text variant="headlineMedium" style={styles.title}>
        NestaGo
      </Text>
      <Text variant="bodyMedium" style={styles.version}>
        Versi {appPackage.version}
      </Text>

      <Surface style={styles.card} elevation={0}>
        <Image source={devProfile} style={styles.avatar} />
        <Text variant="titleMedium" style={styles.devName}>
          Hanz Dev Official
        </Text>
        <Text variant="labelMedium" style={styles.devLabel}>
          Developer
        </Text>
        <Text variant="bodySmall" style={styles.description}>
          NestaGo adalah aplikasi streaming anime, donghua, dan film.
        </Text>
      </Surface>

      <View style={styles.buttons}>
        <Button
          mode="outlined"
          icon="telegram"
          onPress={() => Linking.openURL(TELEGRAM_URL)}
          style={styles.outlineButton}
          textColor={BORDER_ORANGE}>
          Kontak
        </Button>
        <Button
          mode="outlined"
          icon="hand-heart"
          onPress={() => Linking.openURL(SAWERIA_URL)}
          style={styles.outlineButton}
          textColor={BORDER_ORANGE}>
          Dukung di Saweria
        </Button>
      </View>

      <Text variant="labelSmall" style={styles.footer}>
        © Hanz Dev Official
      </Text>
    </ScrollView>
  );
}
export default memo(About);
