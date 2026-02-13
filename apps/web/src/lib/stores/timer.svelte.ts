import type { TimeEntry } from '$lib/api/types';
import { api } from '$lib/api/client';

interface TimerState {
	running: TimeEntry | null;
	elapsed: number;
	intervalId: ReturnType<typeof setInterval> | null;
}

const timerState: TimerState = $state({
	running: null,
	elapsed: 0,
	intervalId: null
});

export function getTimer() {
	return timerState;
}

export async function loadRunningTimer() {
	const result = await api.get<TimeEntry | null>('/time-entries/running');
	if (result.ok && result.data) {
		timerState.running = result.data;
		startTicking();
	}
}

export async function startTimer(projectId: string, taskId?: string, description?: string) {
	const result = await api.post<TimeEntry>('/time-entries/start', {
		project_id: projectId,
		task_id: taskId ?? null,
		description: description ?? null
	});
	if (result.ok) {
		timerState.running = result.data;
		startTicking();
	}
	return result;
}

export async function stopTimer() {
	if (!timerState.running) return;
	const result = await api.post<TimeEntry>(`/time-entries/${timerState.running.id}/stop`);
	if (result.ok) {
		clearTicking();
		timerState.running = null;
		timerState.elapsed = 0;
	}
	return result;
}

function startTicking() {
	clearTicking();
	updateElapsed();
	timerState.intervalId = setInterval(updateElapsed, 1000);
}

function clearTicking() {
	if (timerState.intervalId) {
		clearInterval(timerState.intervalId);
		timerState.intervalId = null;
	}
}

function updateElapsed() {
	if (timerState.running) {
		const start = new Date(timerState.running.started_at).getTime();
		timerState.elapsed = Math.floor((Date.now() - start) / 1000);
	}
}

export function formatElapsed(seconds: number): string {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = seconds % 60;
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
