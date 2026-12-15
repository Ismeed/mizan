import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  ScriptureWorkspace,
  ScriptureSection,
} from '../../src/components/scripture/ScriptureWorkspace';

export default function DedicatedScriptureScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const resolved: ScriptureSection =
    section === 'hadith' || section === 'adhkar' ? section : 'quran';

  return <ScriptureWorkspace mode="single" initialSection={resolved} />;
}
