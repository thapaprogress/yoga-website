import { Request, RequestHandler, Response } from 'express';
import { BookingRecord } from '../types';

/** Reads the admin session token from either supported header. */
export const getAdminToken = (req: Request): string | undefined => {
  const authHeader = req.headers.authorization;
  return authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.substring(7)
    : (req.headers['x-admin-token'] as string | undefined);
};

/** Wraps a route handler so unexpected throws answer with a JSON 500. */
export const route =
  (handler: (req: Request, res: Response) => void): RequestHandler =>
  (req, res) => {
    try {
      handler(req, res);
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  };

export const notFound = (res: Response, message: string) =>
  res.status(404).json({ success: false, error: message });

export const badRequest = (res: Response, message: string) =>
  res.status(400).json({ success: false, error: message });

/** Revenue booked from reservations that are confirmed or already completed. */
export const calculateRevenueUSD = (bookings: BookingRecord[]): number =>
  bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + (b.totalPriceUSD || 0), 0);

/** Detached copy of the bundled seed data, so mutations never touch defaults. */
export const cloneSeedData = <T>(seed: T): T => JSON.parse(JSON.stringify(seed)) as T;
