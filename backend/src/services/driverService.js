const driverRepository = require('../repositories/driverRepository');
const { generateDriverId, getPagination } = require('../utils/helpers');

class DriverService {
  async registerDriver(payload) {
    const driverId = generateDriverId();
    const driver = await driverRepository.create({ driverId, ...payload });
    return driver;
  }

  async getByTelegramId(telegramId) {
    return driverRepository.findByTelegramId(telegramId);
  }

  async listDrivers({ page, limit, ...filters }) {
    const { skip, limit: lim, page: p } = getPagination(page, limit);
    const filter = {};
    if (filters.region) filter['currentLocation.region'] = filters.region;
    if (filters.vehicleType) filter.vehicleType = filters.vehicleType;
    if (filters.isApproved !== undefined) filter.isApproved = filters.isApproved;
    if (filters.isBlocked !== undefined) filter.isBlocked = filters.isBlocked;

    const { items, total } = await driverRepository.findAll({ skip, limit: lim, filter });
    return { items, total, page: p, pages: Math.ceil(total / lim) };
  }

  async findMatchingDriversForCargo(order) {
    return driverRepository.findMatchingDrivers({
      fromRegion: order.fromLocation.region,
      toRegion: order.toLocation.region,
    });
  }

  async approveDriver(driverId) {
    return driverRepository.setApproved(driverId, true);
  }

  async blockDriver(driverId) {
    return driverRepository.setBlocked(driverId, true);
  }

  async unblockDriver(driverId) {
    return driverRepository.setBlocked(driverId, false);
  }

  async deleteDriver(driverId) {
    return driverRepository.deleteByDriverId(driverId);
  }

  async updateDriver(driverId, updates) {
    return driverRepository.updateByDriverId(driverId, updates);
  }
}

module.exports = new DriverService();
