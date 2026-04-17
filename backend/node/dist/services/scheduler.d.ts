import { TripState } from '../models/types.js';
export declare function initScheduler(): void;
export declare function scheduleStateTransition(tripId: string, targetState: TripState, scheduledFor: Date): Promise<void>;
export declare function triggerStateChange(tripId: string, newState: TripState): Promise<void>;
//# sourceMappingURL=scheduler.d.ts.map