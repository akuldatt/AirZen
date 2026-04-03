const { AqiSnapshot, WeatherData, PollutantData } = require("../models");
const { Op } = require("sequelize");

// GET /api/history
exports.getHistory = async (req, res, next) => {
  try {
    const { city, limit = 50, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (city) {
      where.city = { [Op.like]: `%${city}%` };
    }

    const { count, rows } = await AqiSnapshot.findAndCountAll({
      where,
      include: [
        { model: WeatherData, required: false },
        { model: PollutantData, required: false },
      ],
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      success: true,
      data: {
        total: count,
        page: parseInt(page),
        total_pages: Math.ceil(count / limit),
        records: rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/history/cities
exports.getCities = async (req, res, next) => {
  try {
    const { sequelize } = require("../config/db");
    const { QueryTypes } = require("sequelize");

    const cities = await sequelize.query(
      `
      SELECT
        city,
        COUNT(*)          AS total_searches,
        AVG(aqi_value)    AS avg_aqi,
        MAX(aqi_value)    AS max_aqi,
        MIN(aqi_value)    AS min_aqi,
        MAX(createdAt)    AS last_searched
      FROM aqi_snapshots
      WHERE city NOT LIKE '%,%'
      GROUP BY city
      ORDER BY total_searches DESC
      LIMIT 20
    `,
      { type: QueryTypes.SELECT },
    );

    res.json({ success: true, data: cities });
  } catch (err) {
    next(err);
  }
};

// GET /api/history/stats
exports.getUserStats = async (req, res, next) => {
  try {
    const { sequelize } = require("../config/db");
    const { QueryTypes } = require("sequelize");

    const overall = await sequelize.query(
      `
      SELECT
        COUNT(*)              AS total_searches,
        COUNT(DISTINCT city)  AS unique_cities,
        AVG(aqi_value)        AS avg_aqi,
        MAX(aqi_value)        AS worst_aqi,
        MIN(aqi_value)        AS best_aqi
      FROM aqi_snapshots
      WHERE city NOT LIKE '%,%'
    `,
      { type: QueryTypes.SELECT },
    );

    const mostSearched = await sequelize.query(
      `
      SELECT city, COUNT(*) as count
      FROM aqi_snapshots
      WHERE city NOT LIKE '%,%'
      GROUP BY city
      ORDER BY count DESC
      LIMIT 1
    `,
      { type: QueryTypes.SELECT },
    );

    res.json({
      success: true,
      data: {
        ...overall[0],
        most_searched_city: mostSearched[0]?.city || "None",
      },
    });
  } catch (err) {
    next(err);
  }
};
exports.getCityTrend = async (req, res, next) => {
  try {
    const { city, days = 30 } = req.query;
    const { sequelize } = require("../config/db");
    const { QueryTypes } = require("sequelize");

    const cityName =
      city && city !== "null" && city !== "undefined" ? city : "Delhi";

    // Get the most recent 30 days of data for this city
    // regardless of when it was inserted
    const trend = await sequelize.query(
      `
      SELECT
        DATE(a.createdAt)       AS date,
        ROUND(AVG(a.aqi_value)) AS aqi,
        COUNT(*)                AS readings
      FROM aqi_snapshots a
      WHERE a.city = :city
      GROUP BY DATE(a.createdAt)
      ORDER BY date DESC
      LIMIT 30
    `,
      {
        replacements: { city: cityName },
        type: QueryTypes.SELECT,
      },
    );

    // Reverse to show oldest to newest
    const sorted = trend.reverse();

    const formatted = sorted.map((row) => ({
      date: new Date(row.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      aqi: Math.round(row.aqi),
      readings: row.readings,
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
};
