import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAuth } from '@/features/auth/AuthContext';
import {
  createCoupleInvitation,
  fetchCoupleStorageUsageBytes,
  updateCoupleDetails,
  updateMyProfile,
} from '@/features/couple/couple-service';
import { colors, spacing, typography } from '@/theme/tokens';

const FREE_STORAGE_BYTES = 1024 * 1024 * 1024; // 1 GB Supabase Free Tier

export default function SettingsScreen() {
  const router = useRouter();
  const { user, profile, couple, partner, signOut, refreshCoupleState } =
    useAuth();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [coupleName, setCoupleName] = useState(couple?.name ?? '');
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [inviteExpires, setInviteExpires] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: usedBytes = 0 } = useQuery({
    queryKey: ['storage-usage', couple?.id ?? 'none'],
    enabled: Boolean(couple?.id),
    queryFn: () => fetchCoupleStorageUsageBytes(couple!.id),
  });

  const usedMb = (usedBytes / (1024 * 1024)).toFixed(2);
  const pct = Math.min(100, (usedBytes / FREE_STORAGE_BYTES) * 100).toFixed(1);

  async function handleSaveNames() {
    if (!user || !couple) return;
    setBusy(true);
    try {
      await Promise.all([
        updateMyProfile(user.id, { display_name: displayName.trim() }),
        updateCoupleDetails(couple.id, { name: coupleName.trim() || null }),
      ]);
      await refreshCoupleState();
      Alert.alert('Saved', 'Profile and couple space updated.');
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateInvite() {
    setBusy(true);
    try {
      const res = await createCoupleInvitation(48);
      setInviteToken(res.rawToken);
      setInviteExpires(res.expiresAt);
    } catch (err) {
      Alert.alert(
        'Invite Failed',
        err instanceof Error ? err.message : 'Unable to create invite.',
      );
    } finally {
      setBusy(false);
    }
  }

  function handleSignOut() {
    Alert.alert('Sign Out', 'Sign out from this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => signOut(),
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Account & Space</Text>
        <ScrapbookInput
          label="Your Display Name"
          value={displayName}
          onChangeText={setDisplayName}
        />
        <ScrapbookInput
          label="Couple Space Name"
          value={coupleName}
          onChangeText={setCoupleName}
        />
        <ScrapbookButton
          label={busy ? 'Saving...' : 'Save Changes'}
          disabled={busy || !couple}
          onPress={handleSaveNames}
        />
      </PaperSurface>

      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Partner Pairing</Text>
        {partner ? (
          <Text style={typography.body}>
            Paired with: {partner.display_name || 'Your partner'}
          </Text>
        ) : (
          <>
            <Text style={typography.caption}>
              Generate a single-use invitation code (valid 48 hours) for your
              partner.
            </Text>
            <ScrapbookButton
              label="Generate Invitation Code"
              variant="secondary"
              disabled={busy || !couple}
              onPress={handleGenerateInvite}
            />
            {inviteToken ? (
              <View style={styles.inviteBox}>
                <Text selectable style={styles.tokenText}>
                  {inviteToken}
                </Text>
                <Text style={typography.caption}>
                  Expires: {inviteExpires}
                </Text>
                <ScrapbookButton
                  label="Share Code"
                  onPress={() =>
                    Share.share({
                      message: `Join our Our Little World couple space with this single-use code: ${inviteToken}`,
                    })
                  }
                />
              </View>
            ) : null}
          </>
        )}
      </PaperSurface>

      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Cloud Storage (Free Tier)</Text>
        <Text style={typography.body}>
          {usedMb} MB / 1024 MB used ({pct}%)
        </Text>
        <Text style={typography.caption}>
          Photos are compressed for cloud storage. Keep your own camera-roll or
          external backup for long-term archival.
        </Text>
      </PaperSurface>

      <ScrapbookButton
        label="Manage Anniversaries & Special Dates"
        variant="secondary"
        onPress={() => router.push('/special-dates')}
      />

      <ScrapbookButton
        label="Sign Out"
        variant="secondary"
        onPress={handleSignOut}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    gap: spacing.sm,
  },
  inviteBox: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  tokenText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
});
