<?php
/**
 * Mark Notification as Read API
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/db_config.php';

try {
    $db = getDBConnection();
    
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            $input = $_POST;
        }
        
        $user_id = $input['user_id'] ?? null;
        $notification_id = $input['notification_id'] ?? null;
        $mark_all = isset($input['mark_all']) && $input['mark_all'] === true;
        
        if (!$user_id) {
            http_response_code(400);
            echo json_encode(['error' => 'User ID is required']);
            exit();
        }
        
        // Convert user_id if it's a CMS ID
        if (!is_numeric($user_id)) {
            $userStmt = $db->prepare("SELECT id FROM users WHERE cms_id = ?");
            $userStmt->execute([$user_id]);
            $userData = $userStmt->fetch();
            if ($userData) {
                $user_id = $userData['id'];
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid User ID']);
                exit();
            }
        }
        
        if ($mark_all) {
            // Get user's division and lobby for filtering notifications
            $userStmt = $db->prepare("SELECT division, lobby FROM users WHERE id = ?");
            $userStmt->execute([$user_id]);
            $user = $userStmt->fetch();
            
            if ($user) {
                // Get division ID
                $divisionId = null;
                if ($user['division']) {
                    $divStmt = $db->prepare("SELECT id FROM divisions WHERE code = ?");
                    $divStmt->execute([$user['division']]);
                    $divData = $divStmt->fetch();
                    $divisionId = $divData ? $divData['id'] : null;
                }
                
                // Get lobby ID
                $lobbyId = null;
                if ($user['lobby']) {
                    $lobbyStmt = $db->prepare("SELECT id FROM lobbies WHERE name = ?");
                    $lobbyStmt->execute([$user['lobby']]);
                    $lobbyData = $lobbyStmt->fetch();
                    $lobbyId = $lobbyData ? $lobbyData['id'] : null;
                }
                
                // Mark all visible notifications as read
                $sql = "INSERT INTO user_notifications (user_id, notification_id, is_read, read_at)
                        SELECT ?, n.id, 1, NOW()
                        FROM notifications n
                        WHERE n.is_active = 1
                        AND (
                            (n.target_division_id IS NULL AND n.target_lobby_id IS NULL)
                            OR (n.target_division_id = ? AND n.target_lobby_id IS NULL)
                            OR (n.target_lobby_id = ?)
                        )
                        ON DUPLICATE KEY UPDATE is_read = 1, read_at = NOW()";
                
                $stmt = $db->prepare($sql);
                $stmt->execute([$user_id, $divisionId, $lobbyId]);
                
                echo json_encode([
                    'success' => true,
                    'message' => 'All notifications marked as read'
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'User not found']);
            }
        } else {
            // Mark single notification as read
            if (!$notification_id) {
                http_response_code(400);
                echo json_encode(['error' => 'Notification ID is required']);
                exit();
            }
            
            $stmt = $db->prepare("INSERT INTO user_notifications (user_id, notification_id, is_read, read_at) 
                                  VALUES (?, ?, 1, NOW()) 
                                  ON DUPLICATE KEY UPDATE is_read = 1, read_at = NOW()");
            $stmt->execute([$user_id, $notification_id]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Notification marked as read'
            ]);
        }
        
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
    }
    
} catch (Exception $e) {
    error_log("Mark Read Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>
