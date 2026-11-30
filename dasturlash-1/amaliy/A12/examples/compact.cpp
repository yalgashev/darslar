#include <iostream>

int compact(int values[], int n) {
    int kept = 0;
    for (int i = 0; i < n; ++i) {
        if (values[i] >= 0) {
            values[kept] = values[i];
            ++kept;
        }
    }
    return kept;
}

int main() {
    int n = 0;
    int values[100]{};
    std::cin >> n;
    for (int i = 0; i < n; ++i) std::cin >> values[i];
    int kept = compact(values, n);
    std::cout << kept;
    for (int i = 0; i < kept; ++i) std::cout << ' ' << values[i];
    std::cout << '\n';
}

