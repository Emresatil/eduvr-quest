using System;
using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

namespace EduVRQuest
{
    /// <summary>
    /// Unity VR sahnesi tamamlandığında oturum sonucunu EduVR Quest
    /// Next.js API'sine (POST /api/vr/sessions) gönderen ve 6 haneli PIN ile
    /// şifresiz hızlı cihaz eşleştirmesi (POST /api/vr/pair) yapan istemci bileşeni.
    /// İstemci yalnızca başarı yüzdesi ve süre gönderir; XP/Seviye/Rozet sunucuda hesaplanır.
    /// </summary>
    public class EduVRQuestClient : MonoBehaviour
    {
        [Header("EduVR Quest Sunucu Ayarları")]
        [SerializeField] private string apiBaseUrl = "https://eduvr-quest.vercel.app";
        [SerializeField] private string vrApiKey = "BURAYA_VR_API_KEY_GIRIN";

        [Header("Cihaz, Öğrenci ve Modül Bilgisi")]
        [SerializeField] private string deviceCode = "GOZLUK-01";
        [SerializeField] private string studentVrCode = "EDU-4921";
        [SerializeField] private string unitySceneKey = "CelestialSandbox";

        [Serializable]
        private class VrPairPayload
        {
            public string pin;
            public string deviceCode;
        }

        [Serializable]
        private class VrPairResponse
        {
            public bool ok;
            public string vrCode;
            public string studentName;
            public string educationLevel;
            public string deviceCode;
            public string error;
        }

        [Serializable]
        private class VrSessionPayload
        {
            public string vrCode;
            public string deviceCode;
            public string moduleKey;
            public int scorePercent;
            public int durationSeconds;
        }

        /// <summary>
        /// Öğrencinin web profilinden aldığı 6 haneli hızlı PIN koduyla gözlüğü şifresiz eşleştirir.
        /// Eşleşme başarılı olduğunda studentVrCode alanı otomatik güncellenir.
        /// </summary>
        public void PairWithPin(string pin, Action<string, string> onPaired = null, Action<string> onError = null)
        {
            StartCoroutine(PairWithPinRoutine(pin, onPaired, onError));
        }

        private IEnumerator PairWithPinRoutine(string pin, Action<string, string> onPaired, Action<string> onError)
        {
            var payload = new VrPairPayload
            {
                pin = pin?.Trim(),
                deviceCode = string.IsNullOrWhiteSpace(deviceCode) ? null : deviceCode.Trim().ToUpperInvariant()
            };

            string jsonBody = JsonUtility.ToJson(payload);
            byte[] bodyRaw = Encoding.UTF8.GetBytes(jsonBody);
            string endpoint = $"{apiBaseUrl.TrimEnd('/')}/api/vr/pair";

            using (var request = new UnityWebRequest(endpoint, "POST"))
            {
                request.uploadHandler = new UploadHandlerRaw(bodyRaw);
                request.downloadHandler = new DownloadHandlerBuffer();
                request.SetRequestHeader("Content-Type", "application/json");
                request.SetRequestHeader("x-vr-api-key", vrApiKey);

                yield return request.SendWebRequest();

                if (request.result == UnityWebRequest.Result.Success)
                {
                    var response = JsonUtility.FromJson<VrPairResponse>(request.downloadHandler.text);
                    if (response != null && response.ok && !string.IsNullOrEmpty(response.vrCode))
                    {
                        studentVrCode = response.vrCode;
                        Debug.Log($"[EduVR Quest] Cihaz eşleşti: {response.studentName} ({response.vrCode})");
                        onPaired?.Invoke(response.vrCode, response.studentName);
                    }
                    else
                    {
                        string msg = response?.error ?? "Eşleştirme cevabı ayrıştırılamadı.";
                        onError?.Invoke(msg);
                    }
                }
                else
                {
                    Debug.LogError($"[EduVR Quest] PIN Eşleştirme Hatası ({request.responseCode}): {request.downloadHandler.text}");
                    onError?.Invoke(request.downloadHandler.text);
                }
            }
        }

        /// <summary>
        /// Unity içindeki ders/simülasyon bitiş tetikleyicisinden çağrılır.
        /// </summary>
        public void SendCompletedSession(int scorePercent, int durationSeconds)
        {
            int clampedScore = Mathf.Clamp(scorePercent, 0, 100);
            int safeDuration = Mathf.Max(5, durationSeconds);
            StartCoroutine(PostSessionRoutine(clampedScore, safeDuration));
        }

        [ContextMenu("Test: Örnek Oturum Gönder (%100 / 120 sn)")]
        private void SendSampleSessionFromInspector()
        {
            if (!Application.isPlaying)
            {
                Debug.LogWarning("[EduVR Quest] Test göndermek için önce Unity Play modunu başlatın.");
                return;
            }
            SendCompletedSession(100, 120);
        }

        private IEnumerator PostSessionRoutine(int scorePercent, int durationSeconds)
        {
            var payload = new VrSessionPayload
            {
                vrCode = studentVrCode.Trim().ToUpperInvariant(),
                deviceCode = string.IsNullOrWhiteSpace(deviceCode) ? null : deviceCode.Trim().ToUpperInvariant(),
                moduleKey = unitySceneKey.Trim(),
                scorePercent = scorePercent,
                durationSeconds = durationSeconds
            };

            string jsonBody = JsonUtility.ToJson(payload);
            byte[] bodyRaw = Encoding.UTF8.GetBytes(jsonBody);
            string endpoint = $"{apiBaseUrl.TrimEnd('/')}/api/vr/sessions";

            using (var request = new UnityWebRequest(endpoint, "POST"))
            {
                request.uploadHandler = new UploadHandlerRaw(bodyRaw);
                request.downloadHandler = new DownloadHandlerBuffer();
                request.SetRequestHeader("Content-Type", "application/json");
                request.SetRequestHeader("x-vr-api-key", vrApiKey);

                yield return request.SendWebRequest();

                if (request.result == UnityWebRequest.Result.Success)
                {
                    Debug.Log($"[EduVR Quest] Oturum kaydedildi: {request.downloadHandler.text}");
                }
                else
                {
                    Debug.LogError($"[EduVR Quest] Hata ({request.responseCode}): {request.error} - {request.downloadHandler.text}");
                }
            }
        }
    }
}
