import React, { useState } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import type {
  ActivityEvent,
  ExperimentRecord,
  HypothesisRecord,
  LabConfig,
} from '@mad-scientist/core';

export interface LabDashboardProps {
  config: LabConfig;
  hypotheses: HypothesisRecord[];
  experiments: ExperimentRecord[];
  activity: ActivityEvent[];
}

type TabKey = 'overview' | 'experiments' | 'hypotheses' | 'activity';
const TABS: readonly TabKey[] = ['overview', 'experiments', 'hypotheses', 'activity'];

export function LabDashboard({ config, hypotheses, experiments, activity }: LabDashboardProps) {
  const { exit } = useApp();
  const [tab, setTab] = useState<TabKey>('overview');

  useInput((input, key) => {
    if (input === 'q' || key.escape) {
      exit();
    } else if (input === '1') {
      setTab('overview');
    } else if (input === '2') {
      setTab('experiments');
    } else if (input === '3') {
      setTab('hypotheses');
    } else if (input === '4') {
      setTab('activity');
    } else if (key.tab) {
      const idx = TABS.indexOf(tab);
      setTab(TABS[(idx + 1) % TABS.length]!);
    }
  });

  const confirmed = experiments.filter((e) => e.conclusion === 'confirmed').length;
  const refuted = experiments.filter((e) => e.conclusion === 'refuted').length;

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan" paddingX={2} paddingY={1}>
      <Box justifyContent="space-between" marginBottom={1}>
        <Text bold color="cyan">
          MAD SCIENTIST LAB — {config.projectName}
        </Text>
        <Text dimColor>Keys: 1-4 / Tab switch | q quit</Text>
      </Box>

      <Box gap={2} marginBottom={1}>
        {TABS.map((t, i) => (
          <Text key={t} bold={t === tab} color={t === tab ? 'black' : 'white'} backgroundColor={t === tab ? 'cyan' : undefined}>
            {` ${i + 1}:${t} `}
          </Text>
        ))}
      </Box>

      {tab === 'overview' && (
        <Box flexDirection="column">
          <Text>Voice Intensity : {config.personality.intensity}</Text>
          <Text>Default Budget  : {config.persistence.defaultMaxExperiments} experiments</Text>
          <Text>Hypotheses      : {hypotheses.length}</Text>
          <Text>
            Experiments     : {experiments.length} ({confirmed} confirmed, {refuted} refuted)
          </Text>
          <Text>Activity Events : {activity.length}</Text>
          <Box marginTop={1}>
            <Text dimColor>
              Honest view: displays recorded .mad-scientist/ artifacts only — never hidden reasoning.
            </Text>
          </Box>
        </Box>
      )}

      {tab === 'experiments' && (
        <Box flexDirection="column">
          {experiments.length === 0 ? (
            <Text dimColor>No experiments recorded yet.</Text>
          ) : (
            experiments.slice(-10).map((e) => (
              <Text key={e.id}>
                <Text bold>{e.id}</Text> [{e.conclusion ?? e.status}] {e.title}
              </Text>
            ))
          )}
        </Box>
      )}

      {tab === 'hypotheses' && (
        <Box flexDirection="column">
          {hypotheses.length === 0 ? (
            <Text dimColor>No hypotheses recorded yet.</Text>
          ) : (
            hypotheses.slice(-10).map((h) => (
              <Text key={h.id}>
                <Text bold>{h.id}</Text> [{h.status} {h.confidence.toFixed(2)}] {h.title}
              </Text>
            ))
          )}
        </Box>
      )}

      {tab === 'activity' && (
        <Box flexDirection="column">
          {activity.length === 0 ? (
            <Text dimColor>No activity events recorded yet.</Text>
          ) : (
            activity.slice(-10).map((a, idx) => (
              <Text key={`${a.timestamp}-${idx}`}>
                <Text dimColor>{a.timestamp}</Text> [{a.actor}] {a.summary}
              </Text>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}
