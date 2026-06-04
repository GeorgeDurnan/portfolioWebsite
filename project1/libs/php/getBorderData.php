<?php
$filePath = '../data/countryBorders.geo.json';

$border = $_REQUEST['border'];

if (file_exists($filePath)) {
    $rawData = file_get_contents($filePath);

    $geoJson = json_decode($rawData, true);

    if ($border == "true") {
        $responseData = [];
        //Sorts data by the isocode 3 so it is easily retrievable later and so it can convert between iso3 and iso2 also
        foreach ($geoJson['features'] as $feature) {
            $isoCode = $feature['properties']['iso_a3'];
            $responseData[$isoCode] = $feature;
        }
        header('Content-Type: application/json');
        echo json_encode($responseData);

    } else {
        //Gets data for the select 
        $simplifiedArray = [];
        foreach ($geoJson['features'] as $feature) {
            if (isset($feature['properties'])) {
                $props = $feature['properties'];
                $simplifiedArray[] = [
                    'name' => $props['name'],
                    'value' => $props['iso_a3']
                ];
            }
        }

        usort($simplifiedArray, function ($a, $b) {
            return strcmp($a['name'], $b['name']);
        });

        header('Content-Type: application/json');
        echo json_encode($simplifiedArray, JSON_UNESCAPED_UNICODE);
    }
} else {
    header('HTTP/1.1 404 Not Found');
    echo json_encode(['error' => 'File not found']);
}
