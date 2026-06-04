<?php
ini_set('display_errors', 'On');
error_reporting(E_ALL);
$executionStartTime = microtime(true);

$country = rawurlencode($_REQUEST['country']);

//Rest countries fails a lot so I added this to ensure that the if it fails it reverts to my own server 
//However the server costs money for every request so it only runs if rest countries is down
$url = "https://restcountries.com/v3.1/alpha/$country";
$backupUrl = "https://restcountries-production-1e0b.up.railway.app/v3.1/alpha/$country";

function fetchData($currenturl)
{
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_URL, $currenturl);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);

    $result = curl_exec($ch);
    return [$result, (bool) curl_errno($ch)];
}
list($result, $crash) = fetchData($url);
$decode = json_decode($result, true);

if (!$decode || $crash || isset($decode["status"])) {
    list($result, $crash) = fetchData($backupUrl);
    $decode = json_decode($result, true);
    $output["server"] = true;
}
if (!$decode || $crash) {
    $output['status']['code'] = "500";
    $output['status']['description'] = "Internal Server Error - No response from rest countries API and private server";
    $output['data'] = null;
} else if (isset($decode["status"])) {
    $output['status']['code'] = "400";
    $output['status']['name'] = "error";
    $output['status']['description'] = "failure";
    $output['data'] = null;
} else {
    $output['status']['code'] = "200";
    $output['status']['name'] = "ok";
    $output['status']['description'] = "success";
    isset($decode[0]) ? /*Rest countries api */ $output['data'] = $decode[0] : $output['data'] = $decode /*personal server api*/ ;

}
$output['status']['returnedIn'] = intval((microtime(true) - $executionStartTime) * 1000) . " ms";


header('Content-Type: application/json; charset=UTF-8');

echo json_encode($output);
