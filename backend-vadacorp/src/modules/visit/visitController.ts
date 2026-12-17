// backend-vadacorp/src/modules/visit/visitController.ts
import { Request, Response } from "express";
import { VisitService } from "./visitService";
import {
  parseDateYYYYMMDDToUTC,
  formatDateYYYYMMDD,
  ensureTimeHHmm,
} from "../../utils/datetime";

const INVALID_TIME_ERROR = "INVALID_TIME_FORMAT";
const INVALID_DATE_ERROR = "INVALID_DATE";

const validateTimeFormat = (time: string): boolean =>
  /^([01]?\d|2[0-3]):[0-5]\d$/.test(time);

type BodyIn = {
  date: string | Date;
  time: string | Date;
  endTime?: string | null;
  address: string;
  comment?: string;
  classification?: string;
  status?: boolean;
  sellerId: number;
  clientId: number;
  active?: boolean;
};

const parseDateIn = (input: string | Date): Date => {
  if (typeof input === "string") {
    if (input.includes("T")) {
      const date = new Date(input);
      if (Number.isNaN(date.getTime())) throw new Error(INVALID_DATE_ERROR);
      return date;
    }
    return parseDateYYYYMMDDToUTC(input);
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) throw new Error(INVALID_DATE_ERROR);
  return date;
};

const parseTimeIn = (input: string | Date): string => {
  const normalized = ensureTimeHHmm(input);
  if (!validateTimeFormat(normalized)) throw new Error(INVALID_TIME_ERROR);
  return normalized;
};

const parseDateTimeIn = (dateIn: string | Date, timeIn: string | Date) => ({
  date: parseDateIn(dateIn),
  time: parseTimeIn(timeIn),
});

const mapOut = (v: any) => {
  const clientAddress = v.client
    ? `${v.client.address}${v.client.city ? ", " + v.client.city : ""}${v.client.province ? ", " + v.client.province : ""
    }`
    : v.address;

  return {
    ...v,
    date: formatDateYYYYMMDD(v.date),
    time: ensureTimeHHmm(v.time),
    endTime: v.endTime ? ensureTimeHHmm(v.endTime) : null,
    address: clientAddress || v.address,
  };
};

const invalidTimeResponse = (res: Response, field = "time") =>
  res.status(400).json({ error: `Invalid ${field} format. Use HH:mm` });

export class VisitController {
  constructor(private readonly visitService: VisitService) { }

  createVisit = async (req: Request, res: Response) => {
    try {
      const {
        date: dateIn,
        time: timeIn,
        endTime,
        address,
        comment,
        classification,
        status,
        sellerId,
        clientId,
        active,
      } = (req.body ?? {}) as BodyIn;

      if (!dateIn || !timeIn || !address || !sellerId || !clientId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      let date: Date;
      let time: string;
      try {
        ({ date, time } = parseDateTimeIn(dateIn, timeIn));
      } catch (error) {
        if ((error as Error).message === INVALID_TIME_ERROR) {
          return invalidTimeResponse(res);
        }
        return res.status(400).json({ error: "Invalid date or time" });
      }

      const normalizedEndTime =
        endTime !== undefined && endTime !== null && endTime !== ""
          ? parseTimeIn(endTime)
          : null;

      const newVisit = await this.visitService.createVisit(
        date,
        time,
        address,
        comment,
        classification,
        status,
        Number(sellerId),
        Number(clientId),
        normalizedEndTime,
      );

      return res.status(201).json(mapOut(newVisit));
    } catch (error) {
      console.error("Error creating visit:", error);
      return res.status(500).json({ error: "Error creating visit" });
    }
  };

  updateVisit = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const body = (req.body ?? {}) as Partial<BodyIn>;
      const data: Record<string, unknown> = {};

      if (body.date) {
        try {
          data.date = parseDateIn(body.date);
        } catch (error) {
          if ((error as Error).message === INVALID_DATE_ERROR) {
            return res.status(400).json({ error: "Invalid date" });
          }
        }
      }

      if (body.time) {
        try {
          data.time = parseTimeIn(body.time);
        } catch (error) {
          if ((error as Error).message === INVALID_TIME_ERROR) {
            return invalidTimeResponse(res);
          }
        }
      }

      if (body.endTime !== undefined) {
        if (body.endTime === null || body.endTime === "") {
          data.endTime = null;
        } else {
          try {
            data.endTime = parseTimeIn(body.endTime);
          } catch (error) {
            if ((error as Error).message === INVALID_TIME_ERROR) {
              return invalidTimeResponse(res, "end time");
            }
          }
        }
      }

      if (body.address !== undefined) data.address = body.address;
      if (body.comment !== undefined) data.comment = body.comment;
      if (body.classification !== undefined) data.classification = body.classification;
      if (body.status !== undefined) data.status = body.status;
      if (body.active !== undefined) data.active = body.active;

      if (body.sellerId !== undefined) {
        data.sellerId = Number(body.sellerId);
      }
      if (body.clientId !== undefined) {
        data.clientId = Number(body.clientId);
      }

      const updated = await this.visitService.updateVisit(id, data);
      return res.json(mapOut(updated));
    } catch (error) {
      console.error("Error updating visit:", error);
      if (error instanceof Error && error.message === "Cannot edit a completed visit") {
        return res.status(400).json({ error: "Cannot edit a completed visit" });
      }
      return res.status(500).json({ error: "Error updating visit" });
    }
  };

  deleteVisit = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }
      const deleted = await this.visitService.deleteVisit(id);
      return res.json(mapOut(deleted));
    } catch (error) {
      console.error("Error deleting visit:", error);
      return res.status(500).json({ error: "Error deleting visit" });
    }
  };

  getAllVisits = async (req: Request, res: Response) => {
    try {
      const {
        clientId,
        sellerId,
        status,
        classification,
        date,
        dateStart,
        dateEnd,
        time,
        clientName,
        clientBusiness,
        sellerName,
        address,
        comment,
        clientProvince,
        clientCity,
        sellerIds,
        page,
        limit,
      } = req.query ?? {};

      const filters: Record<string, unknown> = {};

      if (clientId) filters.clientId = Number(clientId);
      if (Array.isArray(sellerIds) || typeof sellerIds === "string") {
        const values = Array.isArray(sellerIds)
          ? sellerIds
          : sellerIds.split(",");
        const parsed = values
          .map((value) => Number(String(value).trim()))
          .filter((value) => Number.isInteger(value) && !Number.isNaN(value));
        if (parsed.length > 0) {
          filters.sellerIds = Array.from(new Set(parsed));
        }
      } else if (sellerId) {
        filters.sellerId = Number(sellerId);
      }
      if (status && typeof status === "string") {
        if (status === "completed") filters.status = true;
        if (status === "pending") filters.status = false;
      }
      if (classification === "__null__") {
        filters.classification = null;
      } else if (typeof classification === "string" && classification.trim()) {
        filters.classification = classification.trim();
      }

      if (typeof date === "string" && date.trim()) filters.date = date.trim();
      if (typeof dateStart === "string" && dateStart.trim()) filters.dateStart = dateStart.trim();
      if (typeof dateEnd === "string" && dateEnd.trim()) filters.dateEnd = dateEnd.trim();
      if (typeof time === "string" && time.trim()) filters.time = time.trim();
      if (typeof clientName === "string" && clientName.trim()) filters.clientName = clientName.trim();
      if (typeof clientBusiness === "string" && clientBusiness.trim()) filters.clientBusiness = clientBusiness.trim();
      if (typeof sellerName === "string" && sellerName.trim()) filters.sellerName = sellerName.trim();
      if (typeof address === "string" && address.trim()) filters.address = address.trim();
      if (typeof comment === "string" && comment.trim()) filters.comment = comment.trim();
      if (typeof clientProvince === "string" && clientProvince.trim()) filters.clientProvince = clientProvince.trim();
      if (typeof clientCity === "string" && clientCity.trim()) filters.clientCity = clientCity.trim();

      // Only apply pagination when both page and limit are explicitly provided
      const pagination: { page?: number; limit?: number } = {};
      if (page && !isNaN(Number(page)) && Number(page) > 0) pagination.page = Number(page);
      if (limit && !isNaN(Number(limit)) && Number(limit) > 0) pagination.limit = Math.min(Number(limit), 100);

      const { visits, total } = await this.visitService.findAllVisits(filters, pagination);
      return res.json({ visits: visits.map(mapOut), total });
    } catch (error) {
      console.error("Error fetching visits:", error);
      return res.status(500).json({ error: "Error fetching visits" });
    }
  };

  getVisitsBySeller = async (req: Request, res: Response) => {
    try {
      const sellerId = Number(req.params.sellerId);
      if (Number.isNaN(sellerId)) {
        return res.status(400).json({ error: "Invalid sellerId" });
      }
      const visits = await this.visitService.findVisitsBySeller(sellerId);
      return res.json(visits.map(mapOut));
    } catch (error) {
      return res
        .status(500)
        .json({ error: "Error fetching visits by seller" });
    }
  }

  completeVisit = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const { classification, comment, endTime, startTime } = req.body ?? {};

      if (!endTime || typeof endTime !== "string" || !endTime.trim()) {
        return res.status(400).json({ error: "End time is required" });
      }

      try {
        parseTimeIn(endTime);
        if (startTime) {
          parseTimeIn(startTime);
        }
      } catch (error) {
        if ((error as Error).message === INVALID_TIME_ERROR) {
          const field = startTime ? "start time" : "end time";
          return invalidTimeResponse(res, field);
        }
      }

      if (!classification || !classification.trim()) {
        return res.status(400).json({ error: "Classification is required" });
      }
      if (!comment || !comment.trim()) {
        return res.status(400).json({ error: "Comment is required" });
      }

      const completed = await this.visitService.completeVisit(
        id,
        classification,
        comment,
        ensureTimeHHmm(endTime),
        startTime ? ensureTimeHHmm(startTime) : undefined,
      );
      return res.json(mapOut(completed));
    } catch (error) {
      console.error("Error completing visit:", error);
      if (error instanceof Error && error.message.includes("end time")) {
        return res.status(400).json({ error: error.message });
      }
      return res.status(500).json({ error: "Error completing visit" });
    }
  };

  updateVisitSchedule = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const { date: dateIn, time: timeIn, endTime: endTimeIn } = req.body ?? {};

      if (!dateIn && !timeIn && !endTimeIn) {
        return res.status(400).json({
          error:
            "Must provide at least one field to update (date, time or endTime)",
        });
      }

      let dateParsed: Date | undefined;
      let timeParsed: string | undefined;
      let endTimeParsed: string | null | undefined;

      try {
        if (dateIn) {
          dateParsed = parseDateIn(dateIn);
        }
        if (timeIn) {
          timeParsed = parseTimeIn(timeIn);
        }
        if (endTimeIn !== undefined) {
          if (endTimeIn === null || endTimeIn === "") {
            endTimeParsed = null;
          } else {
            endTimeParsed = parseTimeIn(endTimeIn);
          }
        }
      } catch (error) {
        if ((error as Error).message === INVALID_TIME_ERROR) {
          return invalidTimeResponse(res, endTimeIn ? "end time" : "time");
        }
        return res.status(400).json({ error: "Invalid date or time" });
      }

      const updated = await this.visitService.updateVisitSchedule(
        id,
        dateParsed,
        timeParsed,
        endTimeParsed ?? undefined,
      );
      return res.json(mapOut(updated));
    } catch (error) {
      console.error("Error updating visit schedule:", error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Error updating visit schedule";
      return res.status(400).json({ error: message });
    }
  };

  //stats

  getVisitStats = async (req: Request, res: Response) => {
    try {
      const {
        clientId,
        sellerId,
        sellerIds,
        status,
        classification,
        date,
        dateStart,
        dateEnd,
      } = req.query ?? {};

      const filters: Record<string, unknown> = {};

      if (clientId) filters.clientId = Number(clientId);

      if (Array.isArray(sellerIds) || typeof sellerIds === "string") {
        const values = Array.isArray(sellerIds) ? sellerIds : sellerIds.split(",");
        const parsed = values
          .map((value) => Number(String(value).trim()))
          .filter((value) => Number.isInteger(value) && !Number.isNaN(value));
        if (parsed.length > 0) {
          filters.sellerIds = Array.from(new Set(parsed));
        }
      } else if (sellerId) {
        filters.sellerId = Number(sellerId);
      }

      if (status && typeof status === "string") {
        if (status === "completed") filters.status = true;
        if (status === "pending") filters.status = false;
      }

      if (classification === "__null__") {
        filters.classification = null;
      } else if (typeof classification === "string" && classification.trim()) {
        filters.classification = classification.trim();
      }

      if (typeof date === "string" && date.trim()) filters.date = date.trim();
      if (typeof dateStart === "string" && dateStart.trim()) filters.dateStart = dateStart.trim();
      if (typeof dateEnd === "string" && dateEnd.trim()) filters.dateEnd = dateEnd.trim();

      const stats = await this.visitService.getVisitStats(filters);
      return res.json(stats);
    } catch (error) {
      console.error("Error fetching visit stats:", error);
      return res.status(500).json({ error: "Error fetching visit stats" });
    }
  };


}
