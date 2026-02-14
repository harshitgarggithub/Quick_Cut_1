import { db } from "./db";
import { 
  salons, services, professionals, bookings, users,
  type InsertSalon, type Salon,
  type InsertService, type Service,
  type InsertProfessional, type Professional,
  type InsertBooking, type Booking,
  type User, type UpsertUser
} from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  // Salons
  getSalons(): Promise<Salon[]>;
  getSalon(id: number): Promise<Salon | undefined>;
  createSalon(salon: InsertSalon): Promise<Salon>;
  getSalonsByOwner(ownerId: string): Promise<Salon[]>;

  // Services
  getServicesBySalon(salonId: number): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;

  // Professionals
  getProfessionalsBySalon(salonId: number): Promise<Professional[]>;
  createProfessional(professional: InsertProfessional): Promise<Professional>;

  // Bookings
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingsByUser(userId: string): Promise<(Booking & { salon: Salon, service: Service, professional: Professional })[]>;
  getBookingsBySalon(salonId: number): Promise<(Booking & { user: User, service: Service, professional: Professional })[]>;
  updateBookingStatus(id: number, status: string): Promise<Booking | undefined>;
  getSlots(salonId: number, date: string): Promise<string[]>; // Simple slot logic
}

export class DatabaseStorage implements IStorage {
  // Auth methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Salon methods
  async getSalons(): Promise<Salon[]> {
    return await db.select().from(salons);
  }

  async getSalon(id: number): Promise<Salon | undefined> {
    const [salon] = await db.select().from(salons).where(eq(salons.id, id));
    return salon;
  }

  async createSalon(salon: InsertSalon): Promise<Salon> {
    const [newSalon] = await db.insert(salons).values(salon).returning();
    return newSalon;
  }

  async getSalonsByOwner(ownerId: string): Promise<Salon[]> {
    return await db.select().from(salons).where(eq(salons.ownerId, ownerId));
  }

  // Service methods
  async getServicesBySalon(salonId: number): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.salonId, salonId));
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  // Professional methods
  async getProfessionalsBySalon(salonId: number): Promise<Professional[]> {
    return await db.select().from(professionals).where(eq(professionals.salonId, salonId));
  }

  async createProfessional(professional: InsertProfessional): Promise<Professional> {
    const [newProfessional] = await db.insert(professionals).values(professional).returning();
    return newProfessional;
  }

  // Booking methods
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBookingsByUser(userId: string): Promise<(Booking & { salon: Salon, service: Service, professional: Professional })[]> {
    const result = await db.query.bookings.findMany({
      where: eq(bookings.userId, userId),
      with: {
        salon: true,
        service: true,
        professional: true,
      },
      orderBy: (bookings, { desc }) => [desc(bookings.bookingDate), desc(bookings.bookingTime)],
    });
    return result as (Booking & { salon: Salon, service: Service, professional: Professional })[];
  }

  async getBookingsBySalon(salonId: number): Promise<(Booking & { user: User, service: Service, professional: Professional })[]> {
    const result = await db.query.bookings.findMany({
      where: eq(bookings.salonId, salonId),
      with: {
        user: true,
        service: true,
        professional: true,
      },
      orderBy: (bookings, { desc }) => [desc(bookings.bookingDate), desc(bookings.bookingTime)],
    });
    return result as (Booking & { user: User, service: Service, professional: Professional })[];
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    const [updatedBooking] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updatedBooking;
  }

  async getSlots(salonId: number, dateStr: string): Promise<string[]> {
    // Basic logic: 9am-11pm, 30 min intervals
    // Check existing bookings for that salon/date
    // Filter out taken slots
    const startHour = 9;
    const endHour = 23;
    const interval = 30;

    const allSlots: string[] = [];
    for (let hour = startHour; hour < endHour; hour++) {
      for (let min = 0; min < 60; min += interval) {
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        allSlots.push(timeString);
      }
    }
    
    // Check existing bookings
    // Note: Drizzle date comparison needs date object or string match depending on driver
    // Using string comparison for simplicity with date column
    const existingBookings = await db.select()
      .from(bookings)
      .where(and(
        eq(bookings.salonId, salonId),
        eq(bookings.bookingDate, dateStr),
        eq(bookings.status, 'confirmed') // Only confirmed bookings block slots? Requirement says "Only approved bookings block slot"
      ));

    const bookedTimes = new Set(existingBookings.map(b => b.bookingTime));
    
    return allSlots.filter(slot => !bookedTimes.has(slot));
  }
}

export const storage = new DatabaseStorage();
// Re-export authStorage to satisfy auth module requirements
export const authStorage = storage;
