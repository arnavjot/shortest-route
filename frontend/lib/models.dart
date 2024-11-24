import 'package:latlong2/latlong.dart';

class Road {
  final String to;
  final int km;
  const Road(this.to, this.km);
}

class City {
  final String name;
  final LatLng position;
  final List<Road> roads;

  const City({required this.name, required this.position, required this.roads});

  factory City.fromJson(Map<String, dynamic> json) => City(
        name: json['name'] as String,
        position: LatLng((json['lat'] as num).toDouble(), (json['lng'] as num).toDouble()),
        roads: [
          for (final n in (json['neighbors'] as List? ?? const []))
            Road(n['name'] as String, (n['distance'] as num).round()),
        ],
      );
}

/// The answer for one start/end pair: the cities in order and the total length,
/// or no route at all.
class RouteResult {
  final List<String> path;
  final int? distanceKm;

  const RouteResult({required this.path, required this.distanceKm});

  bool get found => path.isNotEmpty;

  factory RouteResult.fromJson(Map<String, dynamic> json) => RouteResult(
        path: List<String>.from(json['path'] as List),
        distanceKm: (json['distanceKm'] as num?)?.round(),
      );
}
