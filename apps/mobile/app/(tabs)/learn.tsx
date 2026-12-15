import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  ScriptureWorkspace,
  ScriptureSection,
} from '../../src/components/scripture/ScriptureWorkspace';

export default function ScriptureHubScreen() {
  const { tab } = useLocalSearchParams<{ tab?: ScriptureSection }>();
  const initialSection: ScriptureSection =
    tab === 'hadith' || tab === 'adhkar' ? tab : 'quran';

  return <ScriptureWorkspace mode="hub" initialSection={initialSection} />;
}
