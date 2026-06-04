<?php
header('Content-Type: application/json');
$executionStartTime = microtime(true);
$configs = include('config.php');
$currencyApi = $configs["currencyApi"];
$backup = __DIR__ . "/currency-backup";


$oxr_url = "https://openexchangerates.org/api/latest.json?app_id=$currencyApi";

$ch = curl_init($oxr_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);

$result = curl_exec($ch);

function getBackup($executionStartTime, $backup)
{
    if (file_exists($backup)) {
        // Read the local JSON file
        $backupData = file_get_contents($backup);
        $output['status']['code'] = "200";
        $output['status']['name'] = "ok";
        $output['status']['description'] = "success";
        $output['data'] = json_decode($backupData, true);
        $output["backup"] = true;

    } else {
        $output['status']['code'] = "500";
        $output['status']['description'] = "Internal Server Error - No response from Open Exchange Rates API and no backup available";
        $output['data'] = null;
    }
    $output['status']['returnedIn'] = intval((microtime(true) - $executionStartTime) * 1000) . " ms";
    echo json_encode($output);
}

//If request times out
if (curl_errno($ch)) {
    getBackup($executionStartTime, $backup);

} else {
    $decode = json_decode($result, true);
    if (!$decode || isset($decode["error"])) {
        getBackup($executionStartTime, $backup);
    } else {
        $output['status']['code'] = "200";
        $output['status']['name'] = "ok";
        $output['status']['description'] = "success";
        $output['data'] = $decode['rates'];
        file_put_contents($backup, json_encode($output['data']));
        $output['status']['returnedIn'] = intval((microtime(true) - $executionStartTime) * 1000) . " ms";
        echo json_encode($output);
    }

}

