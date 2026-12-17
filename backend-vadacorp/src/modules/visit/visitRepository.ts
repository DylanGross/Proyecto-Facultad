import { Prisma } from "@prisma/client";
import prisma from "../../lib/prismaClient";
import {
  parseDateYYYYMMDDToUTC,
  formatDateYYYYMMDD,
  ensureTimeHHmm,
} from "../../utils/datetime";

export type CreateVisitData = {
  date: Date;
  time: string;
  endTime?: string | null;
  address: string;
  comment?: string;
  classification?: string;
  status?: boolean;
  sellerId: number;
  clientId: number;
};

export type UpdateVisitData = {
  date?: Date | string;
  time?: string;
  endTime?: string | null;
  address?: string;
  comment?: string;
  classification?: string;
  status?: boolean;
  sellerId?: number;
  clientId?: number;
};

export type EndAllVisitsFilters = {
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
};

export type PaginationOptions = {
  page?: number;
  limit?: number;
};

const normalize = (value?: string | null) =>
  value
    ? value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
    : "";

export class VisitRepository {
  async createVisit(data: CreateVisitData) {
    return prisma.visit.create({
      data: {
        date: data.date,
        time: ensureTimeHHmm(data.time),
        endTime: data.endTime ? ensureTimeHHmm(data.endTime) : null,
        address: data.address,
        comment: data.comment,
        classification: data.classification,
        status: data.status ?? false,
        sellerId: data.sellerId,
        clientId: data.clientId,
      },
      include: {
        client: true,
        seller: true,
      },
    });
  }

  async findVisitsBySeller(sellerId: number) {
    return prisma.visit.findMany({
      where: {
        sellerId,
      },
      include: { seller: true, client: true },
      orderBy: [{ date: "desc" }, { time: "desc" }],
    });
  }

  async findById(id: number) {
    return prisma.visit.findUnique({
      where: { id },
      include: {
        client: true,
        seller: true,
      },
    });
  }

  async findAllVisits(filters?: EndAllVisitsFilters, pagination?: PaginationOptions) {
    const where = this.buildWhere(filters);
    const visits = await prisma.visit.findMany({
      where,
      include: {
        client: true,
        seller: true,
      },
      orderBy: [{ date: "desc" }, { time: "desc" }],
    });

    const requiresPostFilter = Boolean(
      filters &&
      (
        filters.clientName ||
        filters.clientBusiness ||
        filters.address ||
        filters.comment ||
        filters.sellerName ||
        filters.clientProvince ||
        filters.clientCity
      ),
    );

    let filteredVisits = visits;

    if (requiresPostFilter) {
      // Additional in-memory filters
      filteredVisits = visits.filter((visit) => {
        if (!filters) return true;

        const clientNameFilter = normalize(filters.clientName);
        const clientBusinessFilter = normalize(filters.clientBusiness);
        const addressFilter = normalize(filters.address);
        const commentFilter = normalize(filters.comment);
        const sellerNameFilter = normalize(filters.sellerName);
        const provinceFilter = normalize(filters.clientProvince);
        const cityFilter = normalize(filters.clientCity);
        const timeFilter = filters.time ? ensureTimeHHmm(filters.time) : null;

        if (clientNameFilter) {
          const firstName = normalize(visit.client?.firstName);
          const lastName = normalize(visit.client?.lastName);
          const combinations = [
            `${firstName} ${lastName}`.trim(),
            `${lastName} ${firstName}`.trim(),
          ].filter(Boolean);
          const matchesName = combinations.some((combo) =>
            combo.includes(clientNameFilter),
          );
          if (!matchesName) {
            return false;
          }
        }

        if (clientBusinessFilter) {
          const business = normalize(visit.client?.businessName);
          if (!business.includes(clientBusinessFilter)) {
            return false;
          }
        }

        if (addressFilter) {
          const clientAddress = normalize(visit.client?.address);
          const visitAddress = normalize(visit.address);
          if (
            !clientAddress.includes(addressFilter) &&
            !visitAddress.includes(addressFilter)
          ) {
            return false;
          }
        }

        if (commentFilter) {
          const comment = normalize(visit.comment);
          if (!comment.includes(commentFilter)) {
            return false;
          }
        }

        if (sellerNameFilter) {
          const sellerName = normalize(
            `${visit.seller?.firstName ?? ""} ${visit.seller?.lastName ?? ""}`,
          );
          if (!sellerName.includes(sellerNameFilter)) {
            return false;
          }
        }

        if (provinceFilter) {
          const provinceVisit = normalize(visit.client?.province);
          if (!provinceVisit.includes(provinceFilter)) {
            return false;
          }
        }

        if (cityFilter) {
          const cityVisit = normalize(visit.client?.city);
          if (!cityVisit.includes(cityFilter)) {
            return false;
          }
        }

        if (timeFilter) {
          const timeVisit = ensureTimeHHmm(visit.time);
          if (timeVisit !== timeFilter) {
            return false;
          }
        }

        return true;
      });
    }

    // Calculate total before pagination
    const total = filteredVisits.length;

    // Apply pagination if specified
    if (pagination && pagination.page && pagination.limit) {
      const skip = (pagination.page - 1) * pagination.limit;
      const take = pagination.limit;
      filteredVisits = filteredVisits.slice(skip, skip + take);
    }

    return { visits: filteredVisits, total };
  }

  async updateVisit(id: number, data: UpdateVisitData) {
    const updateData: Prisma.VisitUpdateInput = { ...data };

    if (data.clientId) {
      updateData.client = { connect: { id: data.clientId } };
      delete (updateData as any).clientId;
    }

    if (data.sellerId) {
      updateData.seller = { connect: { id: data.sellerId } };
    }

    if (typeof data.date === "string" && data.date) {
      const dateDate = new Date(data.date);
      if (Number.isNaN(dateDate.getTime())) {
        throw new Error("Invalid date");
      }
      updateData.date = dateDate;
    }

    if (typeof data.time === "string" && data.time) {
      updateData.time = ensureTimeHHmm(data.time);
    }

    if (data.endTime !== undefined) {
      updateData.endTime =
        data.endTime === null || data.endTime === ""
          ? null
          : ensureTimeHHmm(data.endTime);
    }

    return prisma.visit.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        seller: true,
      },
    });
  }

  async deleteVisit(id: number) {
    return prisma.visit.delete({
      where: { id },
      include: {
        client: true,
        seller: true,
      },
    });
  }

  async completeVisit(
    id: number,
    classification: string,
    comment: string,
    endTime: string,
    startTime?: string,
  ) {
    const data: Prisma.VisitUpdateInput = {
      status: true,
      classification,
      comment,
      endTime: ensureTimeHHmm(endTime),
    };

    if (startTime !== undefined) {
      data.time = ensureTimeHHmm(startTime);
    }

    return prisma.visit.update({
      where: { id },
      data,
      include: {
        client: true,
        seller: true,
      },
    });
  }

  async updateVisitSchedule(
    id: number,
    date?: Date,
    time?: string,
    endTime?: string,
  ) {
    const data: Prisma.VisitUpdateInput = {};

    if (date !== undefined) {
      data.date = date;
    }
    if (time !== undefined) {
      data.time = ensureTimeHHmm(time);
    }
    if (endTime !== undefined) {
      data.endTime =
        endTime === null || endTime === ""
          ? null
          : ensureTimeHHmm(endTime);
    }

    return prisma.visit.update({
      where: { id },
      data,
      include: {
        client: true,
        seller: true,
      },
    });
  }

  private buildWhere(filters?: EndAllVisitsFilters): Prisma.VisitWhereInput {
    const where: Prisma.VisitWhereInput = {};

    if (filters) {
      if (typeof filters.clientId === "number") {
        where.clientId = filters.clientId;
      }

      if (Array.isArray(filters.sellerIds) && filters.sellerIds.length > 0) {
        where.sellerId = { in: filters.sellerIds };
      } else if (typeof filters.sellerId === "number") {
        where.sellerId = filters.sellerId;
      }

      if (typeof filters.status === "boolean") {
        where.status = filters.status;
      }

      if (filters.classification === null) {
        where.classification = { equals: null };
      } else if (
        typeof filters.classification === "string" &&
        filters.classification.trim()
      ) {
        where.classification = filters.classification.trim();
      }

      if (filters.date && filters.date.trim()) {
        const date = parseDateYYYYMMDDToUTC(filters.date.trim());
        where.date = {
          gte: date,
          lt: new Date(date.getTime() + 24 * 60 * 60 * 1000),
        };
      } else {
        const dateFilter: Prisma.DateTimeFilter = {};
        if (filters.dateStart && filters.dateStart.trim()) {
          dateFilter.gte = parseDateYYYYMMDDToUTC(filters.dateStart.trim());
        }
        if (filters.dateEnd && filters.dateEnd.trim()) {
          const dateEnd = parseDateYYYYMMDDToUTC(filters.dateEnd.trim());
          dateFilter.lt = new Date(dateEnd.getTime() + 24 * 60 * 60 * 1000);
        }
        if (Object.keys(dateFilter).length > 0) {
          where.date = dateFilter;
        }
      }

      if (filters.time && filters.time.trim()) {
        const normalizedTime = ensureTimeHHmm(filters.time.trim());
        where.time = {
          startsWith: normalizedTime,
        };
      }
    }
    return where;

  }

  //stats

  async countByClassification(filters?: EndAllVisitsFilters) {
    const where = this.buildWhere(filters);
    return prisma.visit.groupBy({
      by: ["classification"],
      where,
      _count: { _all: true },
    });
  }

  async countByStatus(filters?: EndAllVisitsFilters) {
    const where = this.buildWhere(filters);
    return prisma.visit.groupBy({
      by: ["status"],
      where,
      _count: { _all: true },
    });
  }

  async countBySeller(filters?: EndAllVisitsFilters) {
    const where = { ...this.buildWhere(filters), status: true };

    const grouped = await prisma.visit.groupBy({
      by: ["sellerId"],
      where,
      _count: { _all: true },
    });

    const sellerIds = grouped.map((g) => g.sellerId);

    const sellers = await prisma.seller.findMany({
      where: { id: { in: sellerIds } },
      select: { id: true, firstName: true, lastName: true },
    });

    return grouped.map((g) => {
      const seller = sellers.find((s) => s.id === g.sellerId);
      return {
        sellerId: g.sellerId,
        sellerName: seller ? `${seller.firstName} ${seller.lastName}` : "Desconocido",
        count: g._count._all,
      };
    });
  }
}