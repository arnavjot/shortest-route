import 'package:flutter/material.dart';

import 'api.dart';
import 'route_screen.dart';

void main() {
  runApp(RouteApp(api: HttpRouteApi()));
}

class RouteApp extends StatelessWidget {
  final RouteApi api;
  final bool showMapTiles;
  const RouteApp({super.key, required this.api, this.showMapTiles = true});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Shortest Route',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo), useMaterial3: true),
      home: RouteScreen(api: api, showMapTiles: showMapTiles),
    );
  }
}
