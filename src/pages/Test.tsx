import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import { LIKERT, QUESTIONS } from '../data/questions';
import { computeScores, hollandCode } from '../lib/riasec';
import { profileIsComplete, useAppStore } from '../store/useAppStore';

export default function Test() {
  const navigate = useNavigate();
  const answers = useAppStore((s) => s.answers);
  const current = useAppStore((s) => s.currentQuestion);
  const profile = useAppStore((s) => s.profile);
  const { answer, goToQuestion, saveResult, resetTest } = useAppStore.getState();
  const [confirmReset, setConfirmReset] = useState(false);

  const index = Math.min(current, QUESTIONS.length - 1);
  const question = QUESTIONS[index];
  const answeredCount = useMemo(() => QUESTIONS.filter((q) => answers[q.id]).length, [answers]);
  const allAnswered = answeredCount === QUESTIONS.length;
  const isLast = index === QUESTIONS.length - 1;

  const finish = () => {
    const scores = computeScores(answers);
    saveResult({ scores, code: hollandCode(scores) });
    navigate('/resultats');
  };

  const choose = (value: number) => {
    answer(question.id, value);
    if (!isLast) window.setTimeout(() => goToQuestion(index + 1), 180);
  };

  // Raccourcis clavier : 1–5 pour répondre, flèches pour naviguer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-5]$/.test(e.key)) choose(Number(e.key));
      else if (e.key === 'ArrowLeft' && index > 0) goToQuestion(index - 1);
      else if (e.key === 'ArrowRight' && answers[question.id] && !isLast) goToQuestion(index + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const firstUnanswered = QUESTIONS.findIndex((q) => !answers[q.id]);

  return (
    <Container maxWidth="md" sx={{ mt: { xs: 3, md: 6 } }}>
      {!profileIsComplete(profile) && (
        <Alert severity="info" sx={{ mb: 3 }} action={<Button component={RouterLink} to="/profil" color="inherit" size="small">Compléter</Button>}>
          Complète ton profil (classe, série) pour des recommandations plus précises.
        </Alert>
      )}

      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Question {index + 1} / {QUESTIONS.length}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {answeredCount} réponse{answeredCount > 1 ? 's' : ''}
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={(answeredCount / QUESTIONS.length) * 100} sx={{ height: 8, borderRadius: 4, mb: 4 }} />

      <Card sx={{ p: { xs: 3, md: 5 } }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 700 }}>
          J'aimerais…
        </Typography>
        <Typography variant="h4" component="h1" key={question.id} sx={{ fontSize: { xs: '1.5rem', md: '2rem' }, mt: 1, mb: 4, minHeight: { md: 96 } }}>
          {question.text}
        </Typography>

        <ToggleButtonGroup
          exclusive
          value={answers[question.id] ?? null}
          onChange={(_, v) => v && choose(v)}
          orientation="vertical"
          fullWidth
          aria-label="Ton niveau d'intérêt"
          sx={{ gap: 1, '& .MuiToggleButtonGroup-grouped': { border: 1, borderColor: 'divider', borderRadius: '12px !important', m: 0 } }}
        >
          {LIKERT.map((l) => (
            <ToggleButton key={l.value} value={l.value} sx={{ justifyContent: 'flex-start', py: 1.5, px: 2, textTransform: 'none', fontSize: 16, gap: 2 }}>
              <Box component="kbd" sx={{ fontFamily: 'inherit', fontSize: 12, opacity: 0.6, width: 18 }}>
                {l.value}
              </Box>
              {l.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 4, gap: 1 }}>
          <Button startIcon={<ArrowBackRounded />} disabled={index === 0} onClick={() => goToQuestion(index - 1)}>
            Précédente
          </Button>
          {isLast ? (
            <Button
              variant="contained"
              disabled={!allAnswered}
              onClick={finish}
              endIcon={<ArrowForwardRounded />}
            >
              Voir mes résultats
            </Button>
          ) : (
            <Button endIcon={<ArrowForwardRounded />} disabled={!answers[question.id]} onClick={() => goToQuestion(index + 1)}>
              Suivante
            </Button>
          )}
        </Stack>
        {isLast && !allAnswered && firstUnanswered >= 0 && (
          <Alert severity="warning" sx={{ mt: 2 }} action={<Button color="inherit" size="small" onClick={() => goToQuestion(firstUnanswered)}>Y aller</Button>}>
            Il reste {QUESTIONS.length - answeredCount} question(s) sans réponse.
          </Alert>
        )}
      </Card>

      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 2, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Astuce : touches 1 à 5 pour répondre, ← → pour naviguer. Ta progression est enregistrée.
        </Typography>
        {answeredCount > 0 && (
          <Button size="small" color="inherit" startIcon={<RestartAltRounded />} onClick={() => setConfirmReset(true)}>
            Recommencer
          </Button>
        )}
      </Stack>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)}>
        <DialogTitle>Recommencer le test ?</DialogTitle>
        <DialogContent>
          <DialogContentText>Tes réponses en cours seront effacées. Tes résultats déjà enregistrés sont conservés.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmReset(false)}>Annuler</Button>
          <Button
            color="error"
            onClick={() => {
              resetTest();
              setConfirmReset(false);
            }}
          >
            Recommencer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
