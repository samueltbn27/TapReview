import Foundation
import Vision

for path in CommandLine.arguments.dropFirst() {
    let request = VNDetectBarcodesRequest()
    request.symbologies = [.qr]
    let image = VNImageRequestHandler(url: URL(fileURLWithPath: path))
    try image.perform([request])
    guard let results = request.results, results.count == 1,
          let decoded = results.first?.payloadStringValue else {
        FileHandle.standardError.write(Data("Expected one decodable QR symbol.\n".utf8))
        exit(1)
    }
    print(decoded)
}
