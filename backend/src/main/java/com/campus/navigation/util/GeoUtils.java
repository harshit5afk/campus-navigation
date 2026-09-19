package com.campus.navigation.util;

/** Small geo helpers. All distances are in metres, all bearings in degrees. */
public final class GeoUtils {

    private static final double EARTH_RADIUS_METRES = 6_371_000d;

    private GeoUtils() {
    }

    /** Great-circle distance between two points, in metres. */
    public static double distanceMetres(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        return EARTH_RADIUS_METRES * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    /** Compass bearing from point 1 to point 2, normalised to 0-360. */
    public static double bearingDegrees(double lat1, double lon1, double lat2, double lon2) {
        double phi1 = Math.toRadians(lat1);
        double phi2 = Math.toRadians(lat2);
        double dLon = Math.toRadians(lon2 - lon1);

        double y = Math.sin(dLon) * Math.cos(phi2);
        double x = Math.cos(phi1) * Math.sin(phi2)
                 - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);

        return (Math.toDegrees(Math.atan2(y, x)) + 360) % 360;
    }

    /** Compass direction word for a bearing, e.g. "north-east". */
    public static String compassWord(double bearing) {
        String[] words = {"north", "north-east", "east", "south-east",
                          "south", "south-west", "west", "north-west"};
        int index = (int) Math.round(bearing / 45.0) % 8;
        return words[index];
    }

    /**
     * Turn instruction derived from the change in bearing between two segments.
     * Positive turn = clockwise = right.
     */
    public static String turnWord(double previousBearing, double nextBearing) {
        double delta = ((nextBearing - previousBearing + 540) % 360) - 180;

        if (Math.abs(delta) < 20)  return "Continue straight";
        if (delta >= 20 && delta < 60)    return "Bear right";
        if (delta >= 60 && delta < 135)   return "Turn right";
        if (delta >= 135)                 return "Turn sharp right";
        if (delta <= -20 && delta > -60)  return "Bear left";
        if (delta <= -60 && delta > -135) return "Turn left";
        return "Turn sharp left";
    }
}
