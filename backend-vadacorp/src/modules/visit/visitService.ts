import { VisitRepository, EndAllVisitsFilters } from "./visitRepository";


export class VisitService {
    constructor(private readonly visitRepository: VisitRepository) { }

    async createVisit(
        date: Date,
        time: string,
        address: string,
        comment: string | undefined,
        classification: string | undefined,
        status: boolean | undefined,
        sellerId: number,
        clientId: number,
        endTime: string | null
    ) {
        return this.visitRepository.createVisit({
            date,
            time,
            address,
            comment,
            classification,
            status,
            sellerId,
            clientId,
            endTime,
        });
    }

    async findVisitsBySeller(sellerId: number) {
        return this.visitRepository.findVisitsBySeller(sellerId);
    }

    async findAllVisits(filters?: {
        clientId?: number;
        sellerId?: number;
        sellerIds?: number[];
        status?: boolean;
        classification?: string | null;
        date?: string;
        dateStart?: string;
        dateEnd?: string;
        time?: string;
        clientName?: string;
        clientBusiness?: string;
        sellerName?: string;
        address?: string;
        comment?: string;
        clientProvince?: string;
        clientCity?: string;
    }, pagination?: { page?: number; limit?: number }) {
        return this.visitRepository.findAllVisits(filters, pagination);
    }

    async updateVisit(
        id: number,
        data: {
            date?: Date,
            time?: string,
            endTime?: string | null,
            address?: string,
            comment?: string,
            classification?: string,
            status?: boolean,
            sellerId?: number,
            clientId?: number,
        }
    ) {
        const existingVisit = await this.visitRepository.findById(id);
        if (!existingVisit) throw new Error("Visit not found");
        if (existingVisit.status === true) throw new Error("Cannot edit a completed visit");
        return this.visitRepository.updateVisit(id, data);
    }

    async deleteVisit(id: number) {
        return this.visitRepository.deleteVisit(id);
    }

    async completeVisit(id: number, classification: string, comment: string, endTime?: string, startTime?: string) {

        const existingVisit = await this.visitRepository.findById(id);
        if (!existingVisit) throw new Error("Visit not found");
        if (existingVisit.status === true) throw new Error("Already completed");

        // Validate that the visit is today or earlier
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to compare only dates

        const visitDate = new Date(existingVisit.date);
        visitDate.setHours(0, 0, 0, 0); // Reset time to compare only dates

        if (visitDate > today) {
            throw new Error("Cannot complete a future visit. Only visits from today or earlier can be completed.");
        }

        // If the visit is TODAY, validate that the time has already passed
        const isToday = visitDate.getTime() === today.getTime();
        if (isToday && existingVisit.time) {
            const [visitHour, visitMinute] = existingVisit.time.split(':').map(Number);
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();

            const visitMinutes = visitHour * 60 + visitMinute;
            const currentMinutes = currentHour * 60 + currentMinute;

            if (visitMinutes > currentMinutes) {
                throw new Error("Cannot complete a visit that has not occurred yet. The scheduled time is in the future.");
            }
        }

        // Validate that endTime exists (should come from controller)
        if (!endTime) throw new Error("End time is required");

        const finalStartTime = startTime ?? existingVisit.time;

        // Direct string comparison "HH:mm"
        if (endTime < finalStartTime) {
            throw new Error("End time cannot be earlier than start time");
        }

        // Correct order: endTime is required, startTime is optional
        return await this.visitRepository.completeVisit(
            id,
            classification,
            comment,
            endTime,           // ← endTime required (already validated)
            startTime          // ← startTime optional (can be undefined)
        );
    }

    async updateVisitSchedule(id: number, date?: Date, time?: string, endTime?: string) {
        // Get current visit
        const existingVisit = await this.visitRepository.findById(id);
        if (!existingVisit) throw new Error("Visit not found");
        if (existingVisit.status === true) throw new Error("Cannot edit a completed visit");

        // Determine which time to use for validating endTime
        const timeToValidate = time ?? existingVisit.time;

        // Validate that endTime >= time (if endTime is provided) - direct string comparison
        if (endTime && endTime < timeToValidate) {
            throw new Error("End time cannot be earlier than start time");
        }

        // Call repository
        return await this.visitRepository.updateVisitSchedule(id, date, time, endTime);
    }

    //stats
    async getVisitStats(filters?: EndAllVisitsFilters) {
        const [byClassification, byStatus, bySeller] = await Promise.all([
            this.visitRepository.countByClassification(filters),
            this.visitRepository.countByStatus(filters),
            this.visitRepository.countBySeller(filters),
        ]);

        return {
            byClassification: byClassification.map((item) => ({
                classification: item.classification,
                count: item._count._all,
            })),
            byStatus: {
                completed: byStatus.find((s) => s.status === true)?._count._all ?? 0,
                pending: byStatus.find((s) => s.status === false)?._count._all ?? 0,
            },
            bySeller,
        };
    }
}
