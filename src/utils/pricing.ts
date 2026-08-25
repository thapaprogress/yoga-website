import { RoomType } from '../types';

export const USD_TO_NPR_RATE = 134;

/** Accommodation surcharge applied on top of the package base price. */
export const ROOM_PRICE_MULTIPLIERS: Record<RoomType, number> = {
  'Shared Sangha Room': 1,
  'Private Himalayan Room': 1.15,
  'Deluxe Mountain Cottage': 1.35,
};

export const getRoomMultiplier = (roomType?: string): number =>
  ROOM_PRICE_MULTIPLIERS[roomType as RoomType] ?? 1;

export const calculateBookingTotalUSD = (
  basePriceUSD: number,
  participants: number,
  roomType?: string
): number => Math.round(basePriceUSD * participants * getRoomMultiplier(roomType));

export const usdToNpr = (priceUSD: number): number => Math.round(priceUSD * USD_TO_NPR_RATE);
