<?php
ini_set('display_errors', 'On');
error_reporting(E_ALL);
$executionStartTime = microtime(true);

$configs = include('config.php');
$fmApi = $configs["fmApi"];
$country = $_REQUEST['country'];

//Last FM is a legacy API and therefore althought it claims to use modern  ISO 3166-1 country names standard in its documentation some manual correction is neccesary
$lastFmQuirks = [
    "Czechia" => "Czech Republic",
    "Russia" => "Russian Federation",
    "Vietnam" => "Viet nam",
    "North Macedonia" => "Macedonia",
    "Syria" => "Syrian Arab Republic",
    "Laos" => "Lao People's Democratic Republic",
    "DR Congo" => "Congo",
    "Republic of the Congo" => "Congo",
    "Eswatini" => "Swaziland",
    "South Korea" => "Korea, Republic Of"

];

if (isset($lastFmQuirks[$country])) {
    $country = $lastFmQuirks[$country];
}
$country = urlencode($country);

$url = "http://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=$country&api_key=$fmApi&format=json";
$ch = curl_init();
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_URL, $url);

$result = curl_exec($ch);

$decode = json_decode($result, true);
if (!$decode) {
    $output['status']['code'] = "500";
    $output['status']['description'] = "Internal Server Error - No response from audioscrobbler API";
    $output['data'] = null;
} else if (isset($decode["error"])) {
    $output['status']['code'] = "400";
    $output['status']['name'] = "error";
    $output['status']['description'] = "failure";
    $output['tracks'] = [];
} else {
    $output['status']['code'] = "200";
    $output['status']['name'] = "ok";
    $output['status']['description'] = "success";
    $output['tracks'] = $decode['tracks'];
}
$output['status']['returnedIn'] = intval((microtime(true) - $executionStartTime) * 1000) . " ms";

header('Content-Type: application/json; charset=UTF-8');

echo json_encode($output);
