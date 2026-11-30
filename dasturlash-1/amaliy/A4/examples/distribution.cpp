#include <iomanip>
#include <iostream>

int main() {
    int sheets, people;
    std::cin >> sheets >> people;
    int share = sheets / people;
    int remainder = sheets % people;
    double mean = static_cast<double>(sheets) / people;
    std::cout << share << ' ' << remainder << ' '
              << std::fixed << std::setprecision(2) << mean << '\n';
    return 0;
}
