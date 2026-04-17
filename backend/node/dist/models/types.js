"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TripStatus = exports.TripState = void 0;
var TripState;
(function (TripState) {
    TripState["PRE_TRIP"] = "pre-trip";
    TripState["IN_TRIP"] = "in-trip";
    TripState["BETWEEN_TRIPS"] = "between-trips";
})(TripState || (exports.TripState = TripState = {}));
var TripStatus;
(function (TripStatus) {
    TripStatus["PENDING"] = "pending";
    TripStatus["ACTIVE"] = "active";
    TripStatus["COMPLETED"] = "completed";
    TripStatus["CANCELLED"] = "cancelled";
})(TripStatus || (exports.TripStatus = TripStatus = {}));
//# sourceMappingURL=types.js.map