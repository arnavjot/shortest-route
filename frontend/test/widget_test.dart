import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:frontend/api.dart';
import 'package:frontend/main.dart';
import 'package:frontend/models.dart';
import 'package:latlong2/latlong.dart';

/// A backend stand-in: three cities, a fixed answer, or a failure.
class FakeApi implements RouteApi {
  bool failCities;
  RouteResult answer;
  final requests = <List<String>>[];

  FakeApi({this.failCities = false, this.answer = const RouteResult(path: ['Delhi', 'Jaipur', 'Mumbai'], distanceKm: 1700)});

  @override
  Future<List<City>> cities() async {
    if (failCities) throw const ApiException("Can't reach the server. Is the backend running?");
    return const [
      City(name: 'Delhi', position: LatLng(28.61, 77.21), roads: [Road('Jaipur', 280)]),
      City(name: 'Jaipur', position: LatLng(26.91, 75.79), roads: [Road('Delhi', 280), Road('Mumbai', 1420)]),
      City(name: 'Mumbai', position: LatLng(19.08, 72.88), roads: [Road('Jaipur', 1420)]),
    ];
  }

  @override
  Future<RouteResult> route(String start, String end) async {
    requests.add([start, end]);
    return answer;
  }
}

Future<void> pickCity(WidgetTester tester, String picker, String city) async {
  await tester.tap(find.byKey(Key(picker)));
  await tester.pumpAndSettle();
  await tester.tap(find.text(city).last);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('finds a route and shows its distance and stops', (tester) async {
    final api = FakeApi();
    await tester.pumpWidget(RouteApp(api: api, showMapTiles: false));
    await tester.pumpAndSettle();

    final button = find.widgetWithText(FilledButton, 'Find shortest route');
    expect(tester.widget<FilledButton>(button).onPressed, isNull, reason: 'disabled until both cities are picked');

    await pickCity(tester, 'start', 'Delhi');
    await pickCity(tester, 'end', 'Mumbai');
    await tester.tap(button);
    await tester.pumpAndSettle();

    expect(api.requests, [
      ['Delhi', 'Mumbai']
    ]);
    expect(find.byKey(const Key('distance')), findsOneWidget);
    expect(find.text('1700 km'), findsOneWidget);
    expect(find.text('Delhi  →  Jaipur  →  Mumbai'), findsOneWidget);
  });

  testWidgets('says so when there is no road route', (tester) async {
    final api = FakeApi(answer: const RouteResult(path: [], distanceKm: null));
    await tester.pumpWidget(RouteApp(api: api, showMapTiles: false));
    await tester.pumpAndSettle();
    await pickCity(tester, 'start', 'Delhi');
    await pickCity(tester, 'end', 'Mumbai');
    await tester.tap(find.text('Find shortest route'));
    await tester.pumpAndSettle();
    expect(find.text('There is no road route from Delhi to Mumbai.'), findsOneWidget);
  });

  testWidgets('shows the error and retries when the backend is down', (tester) async {
    final api = FakeApi(failCities: true);
    await tester.pumpWidget(RouteApp(api: api, showMapTiles: false));
    await tester.pumpAndSettle();
    expect(find.textContaining("Can't reach the server"), findsOneWidget);

    api.failCities = false;
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(find.text('Find shortest route'), findsOneWidget);
  });

  testWidgets('swapping exchanges start and destination', (tester) async {
    final api = FakeApi();
    await tester.pumpWidget(RouteApp(api: api, showMapTiles: false));
    await tester.pumpAndSettle();
    await pickCity(tester, 'start', 'Delhi');
    await pickCity(tester, 'end', 'Mumbai');
    await tester.tap(find.byTooltip('Swap'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Find shortest route'));
    await tester.pumpAndSettle();
    expect(api.requests.single, ['Mumbai', 'Delhi']);
  });
}
