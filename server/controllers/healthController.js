import { getHealthStatus, getRootInfo } from '../services/healthService.js';

export function getRoot(_req, res) {
  res.status(200).json(getRootInfo());
}

export function getHealth(_req, res) {
  res.status(200).json(getHealthStatus());
}

