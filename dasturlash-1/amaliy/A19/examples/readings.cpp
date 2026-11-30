#include <fstream>
#include <iostream>

int main() {
    std::ifstream input("readings.txt");
    int count;
    if (!(input >> count) || count < 0 || count > 100) {
        std::cerr << "INPUT_ERROR\n";
        return 1;
    }
    int below = 0, total = 0;
    for (int i = 0; i < count; ++i) {
        int value;
        if (!(input >> value) || value < -50 || value > 50) {
            std::cerr << "INPUT_ERROR\n";
            return 1;
        }
        below += (value < 0);
        total += value;
    }
    input >> std::ws;
    if (input.bad() || !input.eof()) {
        std::cerr << "INPUT_ERROR\n";
        return 1;
    }
    std::ofstream output("summary.txt");
    output << below << ' ' << total << '\n';
    output.close();
    if (!output) {
        std::cerr << "OUTPUT_ERROR\n";
        return 2;
    }
}
