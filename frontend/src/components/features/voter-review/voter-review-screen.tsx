import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { useDocumentTitle } from "@/hooks/use-document-title";
import {
  setVoterTallyOnly,
  getVoterDraft,
  getVoterToken,
} from "@/lib/voter-session";
import { submitVoterVote } from "@/services/voter-auth-service";
import { useVoterBallot } from "@/hooks/use-voter-ballot";
import type { BallotPosition, VoterSelection, SignaturePoint } from "@/types/voter";
import { CandidateProfile } from "@/components/features/voter-shared/candidate-profile";
import { VoteVerification } from "@/components/features/voter-shared/vote-verification";
import { BallotReference } from "@/components/features/voter-shared/ballot-reference";
import { BallotSteps, StudentLayout } from "@/components/features/voter-shared/student-layout";
import { ArrowLeft, ArrowRight, CheckCircle, LockSimple } from "@phosphor-icons/react";

import "./voter-review-screen.css";
import { PageSkeleton } from "@/components/common/page-skeleton";

function displayPosition(name: string): string {
  return name.toLowerCase() === "senator" ? "Senators" : name;
}

export function VoterReviewScreen() {
  const navigate = useNavigate();
  const token = getVoterToken();
  const storedDraft = getVoterDraft();
  const [selections] = useState<VoterSelection[]>(storedDraft);
  const [submitting, setSubmitting] = useState(false);
  const { ballot, loading, error: ballotError } = useVoterBallot(token, submitting);
  const [signature, setSignature] = useState<SignaturePoint[][]>([]);
  const [thumbmark, setThumbmark] = useState(false);
  const [message, setMessage] = useState("");

  useDocumentTitle("Review Vote | CPC Vote");

  const reviewedPositions = useMemo(
    () => (ballot?.positions ?? []).map((position) => ({
      ...position,
      selectedCandidates: position.candidates.filter((candidate) =>
        selections.some(
          (selection) =>
            selection.position_id === position.id &&
            selection.candidate_student_id === candidate.student_id,
        ),
      ),
    })),
    [ballot, selections],
  );

  const canSubmit = ballot !== null
    && !ballotError
    && ballot.can_submit_vote
    && reviewedPositions.length > 0;

  const confirmationHint = ballotError
    ? "Waiting for ballot information to refresh. Your choices and verification are kept."
    : !ballot?.can_submit_vote
      ? "Voting is unavailable. The election must be active, within its voting period, and have candidates in every position."
      : reviewedPositions.length === 0
        ? "No ballot positions are available. Please contact the election administrator."
        : !signature.length || !thumbmark
          ? "Complete your electronic signature and on-screen thumbmark confirmation to enable Confirm Vote."
          : "Your ballot is submitted only when you press Confirm Vote.";

  async function handleConfirm() {
    if (submitting) return;
    if (signature.length === 0 || !thumbmark) {
      setMessage("Add your signature and confirm your on-screen thumbmark before submitting.");
      return;
    }
    if (!canSubmit) {
      setMessage("This election is not accepting ballots right now.");
      return;
    }

    if (!token || !ballot) {
      navigate("/voter/login", { replace: true });
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await submitVoterVote(token, {
        ballot_reference_id: ballot.ballot_reference?.id,
        election_id: ballot.election.id,
        selections,
        signature,
        thumbmark_confirmed: thumbmark,
      });
      setVoterTallyOnly(true);
      navigate("/voter/tally", {
        replace: true,
        state: { confirmationMessage: response.message },
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your vote could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <PageSkeleton kind="review" label="Loading your ballot review" />;
  }

  if (!ballot) {
    return (
      <section className="student-empty" role="alert">
        {ballotError || message || "Unable to load your ballot review."}
      </section>
    );
  }

  return (
    <StudentLayout title="Review Vote" description="Unselected positions count as abstentions. Confirm Vote records your attendance and makes your ballot final.">
      <BallotSteps review />
      <BallotReference reference={ballot?.ballot_reference} />
      {selections.length === 0 && <p className="student-notice" role="status">You are submitting a blank ballot. Your attendance will be recorded without voting for any candidate.</p>}
      <div className="review-layout">
        <div><div className="voter-review__positions">{reviewedPositions.map((position) => <ReviewPosition key={position.id} position={position} />)}</div>
          <VoteVerification signature={signature} onSignature={setSignature} thumbmark={thumbmark} onThumbmark={setThumbmark} disabled={submitting} />
        </div>
        <aside className="review-checklist" aria-label="Confirmation checklist"><LockSimple aria-hidden="true" weight="light" /><h2>One last check</h2><p>Make sure your choices reflect your voice.</p><ul>
          <li><CheckCircle aria-hidden="true" weight={canSubmit ? "fill" : "light"} /><span>Review your choices and abstentions</span></li>
          <li data-complete={signature.length > 0}><CheckCircle aria-hidden="true" weight={signature.length ? "fill" : "light"} /><span>Add your electronic signature</span></li>
          <li data-complete={thumbmark}><CheckCircle aria-hidden="true" weight={thumbmark ? "fill" : "light"} /><span>Confirm your on-screen thumbmark</span></li>
        </ul><p className="review-checklist__note" id="review-confirmation-help" role="status">{confirmationHint}</p></aside>
      </div>
      <div className="voter-review__actions"><Button variant="project" className="student-button student-button--secondary" disabled={submitting} onClick={() => navigate("/voter/ballot")} type="button"><ArrowLeft aria-hidden="true" />Go Back</Button><Button variant="project" aria-describedby="review-confirmation-help" className="student-button" disabled={submitting || !canSubmit || !signature.length || !thumbmark} onClick={handleConfirm} type="button">{submitting ? "Confirming..." : "Confirm Vote"}<ArrowRight aria-hidden="true" /></Button></div>
      <p aria-live="polite" className="student-error" role="status">{message || ballotError}</p>
    </StudentLayout>
  );
}


function ReviewPosition({
  position,
}: {
  position: BallotPosition & { selectedCandidates: BallotPosition["candidates"] };
}) {
  return (
    <section className="review-position">
      <h2>{displayPosition(position.name)}</h2>
      <div className="review-position__candidates">{position.selectedCandidates.length > 0 ? position.selectedCandidates.map((candidate) => <CandidateProfile candidate={candidate} key={candidate.student_id} />) : <p>No candidate selected (abstain)</p>}</div>
    </section>
  );
}
