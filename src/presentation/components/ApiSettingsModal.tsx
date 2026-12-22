import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type {
  DataSourceMode,
  SimulatedError,
} from '../../data/datasources/WishlistApiDataSource';
import {Colors} from '../theme/colors';

const ERROR_OPTIONS: Array<{id: SimulatedError; label: string; hint: string}> =
  [
    {
      id: 'NONE',
      label: 'No error (Healthy)',
      hint: 'Loads wishlist items normally',
    },
    {
      id: 'SERVER_ERROR',
      label: '500 Server Error',
      hint: 'Shows typed SERVER_ERROR state + Retry',
    },
    {
      id: 'UNAUTHORIZED',
      label: '401 Unauthorized',
      hint: 'Shows expired/missing token error',
    },
    {
      id: 'NOT_FOUND',
      label: '404 Not Found',
      hint: 'Shows missing resource error',
    },
    {
      id: 'NETWORK_ERROR',
      label: 'Network Offline',
      hint: 'Shows connectivity error state',
    },
    {
      id: 'ROLLBACK_ON_DELETE',
      label: 'Fail on Delete (Rollback)',
      hint: 'Removes item then restores it on 500',
    },
  ];

interface ApiSettingsModalProps {
  visible: boolean;
  draftMode: DataSourceMode;
  draftToken: string;
  draftError: SimulatedError;
  onChangeMode: (mode: DataSourceMode) => void;
  onChangeToken: (token: string) => void;
  onChangeError: (err: SimulatedError) => void;
  onClose: () => void;
  onApply: () => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  visible,
  draftMode,
  draftToken,
  draftError,
  onChangeMode,
  onChangeToken,
  onChangeError,
  onClose,
  onApply,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.head}>
            <Text style={styles.title}>API &amp; Error Simulator</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close settings"
              onPress={onClose}
              style={styles.closeBtn}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>

          <View style={styles.modeToggle}>
            <Pressable
              accessibilityRole="button"
              onPress={() => onChangeMode('demo')}
              style={[
                styles.modeBtn,
                draftMode === 'demo' && styles.modeBtnActive,
              ]}>
              <Text
                style={[
                  styles.modeBtnText,
                  draftMode === 'demo' && styles.modeBtnTextActive,
                ]}>
                Demo Mock Data
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => onChangeMode('live')}
              style={[
                styles.modeBtn,
                draftMode === 'live' && styles.modeBtnActive,
              ]}>
              <Text
                style={[
                  styles.modeBtnText,
                  draftMode === 'live' && styles.modeBtnTextActive,
                ]}>
                Live Route API
              </Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            {draftMode === 'demo' ? (
              <View style={styles.optionList}>
                {ERROR_OPTIONS.map(opt => {
                  const active = draftError === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      accessibilityRole="button"
                      onPress={() => onChangeError(opt.id)}
                      style={[
                        styles.option,
                        active && styles.optionActive,
                      ]}>
                      <Text style={styles.optionLabel}>{opt.label}</Text>
                      <Text style={styles.optionHint}>{opt.hint}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.liveBox}>
                <Text style={styles.liveNote}>
                  Endpoint:{' '}
                  <Text style={styles.liveCode}>
                    https://ecommerce.routemisr.com/api/v1/wishlist
                  </Text>
                </Text>
                <Text style={styles.tokenLabel}>Route JWT Token</Text>
                <TextInput
                  style={styles.tokenInput}
                  value={draftToken}
                  onChangeText={onChangeToken}
                  placeholder="Paste token from Route API login..."
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onApply}
            style={({pressed}) => [
              styles.applyBtn,
              pressed && styles.applyBtnPressed,
            ]}>
            <Text style={styles.applyBtnText}>Apply &amp; Reload</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </KeyboardAvoidingView>
  </Modal>
);

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: Colors.backdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
    maxHeight: '85%',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 20,
    lineHeight: 22,
    color: Colors.text,
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 8,
    padding: 4,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 12,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBtnActive: {
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: Colors.main,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  modeBtnTextActive: {
    color: Colors.main,
    fontWeight: '600',
  },
  scroll: {
    marginBottom: 16,
  },
  optionList: {
    gap: 8,
  },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.optionBorder,
    backgroundColor: Colors.white,
    gap: 2,
  },
  optionActive: {
    borderColor: Colors.main,
    backgroundColor: Colors.optionActiveBg,
  },
  optionLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.text,
  },
  optionHint: {
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  liveBox: {
    gap: 8,
    paddingBottom: 8,
  },
  liveNote: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  liveCode: {
    color: Colors.main,
    fontWeight: '600',
  },
  tokenLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
  },
  tokenInput: {
    height: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 12,
    fontSize: 13,
    color: Colors.text,
    backgroundColor: Colors.white,
  },
  applyBtn: {
    width: '100%',
    height: 44,
    borderRadius: 15,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnPressed: {
    backgroundColor: Colors.mainDark,
  },
  applyBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '500',
  },
});
