<?php
/**
 * Track file views - marks files as read by users
 * Removes the "New" tag for the user
 */

require_once __DIR__ . '/../config/db_config.php';

header('Content-Type: application/json');

// Get request data
$data = json_decode(file_get_contents('php://input'), true);
$fileId = $data['file_id'] ?? '';
$userId = $data['user_id'] ?? '';

if (empty($fileId) || empty($userId)) {
    echo json_encode(['success' => false, 'error' => 'File ID and User ID required']);
    exit;
}

try {
    $pdo = getDBConnection();
    
    // Check if view already exists
    $checkStmt = $pdo->prepare("SELECT id FROM file_views WHERE file_id = ? AND user_id = ?");
    $checkStmt->execute([$fileId, $userId]);
    
    if ($checkStmt->rowCount() === 0) {
        // Insert new view record
        $insertStmt = $pdo->prepare("INSERT INTO file_views (file_id, user_id, viewed_at) VALUES (?, ?, NOW())");
        $insertStmt->execute([$fileId, $userId]);
    }
    
    echo json_encode(['success' => true, 'message' => 'File marked as viewed']);
    
} catch (PDOException $e) {
    error_log("[ViewFile] Error: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
