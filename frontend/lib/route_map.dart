import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';

import 'models.dart';

/// OpenStreetMap with every city and road; the current route drawn on top.
/// Tapping a city picks it (as the start, then as the destination).
class RouteMap extends StatelessWidget {
  final List<City> cities;
  final List<String> route;
  final String? start;
  final String? end;
  final ValueChanged<String> onCityTap;
  final bool showTiles; // off in tests, which can't load map tiles

  const RouteMap({
    super.key,
    required this.cities,
    required this.route,
    required this.start,
    required this.end,
    required this.onCityTap,
    this.showTiles = true,
  });

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final byName = {for (final c in cities) c.name: c};
    final drawn = <String>{};
    final roads = <Polyline>[
      for (final c in cities)
        for (final r in c.roads)
          if (byName.containsKey(r.to) && drawn.add(([c.name, r.to]..sort()).join('|')))
            Polyline(points: [c.position, byName[r.to]!.position], strokeWidth: 2, color: Colors.blueGrey.withOpacity(0.45)),
    ];
    final routeLine = Polyline(
      points: [for (final name in route) if (byName[name] != null) byName[name]!.position],
      strokeWidth: 5,
      color: scheme.primary,
    );

    return FlutterMap(
      options: MapOptions(
        initialCameraFit: CameraFit.bounds(
          bounds: LatLngBounds.fromPoints([for (final c in cities) c.position]),
          padding: const EdgeInsets.all(36),
        ),
        interactionOptions: const InteractionOptions(flags: InteractiveFlag.all & ~InteractiveFlag.rotate),
      ),
      children: [
        if (showTiles)
          TileLayer(
            urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            userAgentPackageName: 'com.arnavjot.dijkstra',
          ),
        PolylineLayer(polylines: [...roads, if (route.length > 1) routeLine]),
        MarkerLayer(markers: [
          for (final c in cities)
            Marker(
              point: c.position,
              width: 110,
              height: 46,
              child: _CityPin(
                name: c.name,
                color: c.name == start
                    ? Colors.green.shade700
                    : c.name == end
                        ? Colors.red.shade700
                        : route.contains(c.name)
                            ? scheme.primary
                            : Colors.blueGrey,
                onTap: () => onCityTap(c.name),
              ),
            ),
        ]),
        if (showTiles)
          const RichAttributionWidget(attributions: [TextSourceAttribution('OpenStreetMap contributors')]),
      ],
    );
  }
}

class _CityPin extends StatelessWidget {
  final String name;
  final Color color;
  final VoidCallback onTap;
  const _CityPin({required this.name, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(6)),
          child: Text(name, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600)),
        ),
        Icon(Icons.location_on, size: 22, color: color),
      ]),
    );
  }
}
