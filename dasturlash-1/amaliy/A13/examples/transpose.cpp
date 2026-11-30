#include <iostream>

int main() {
    int rows = 0, cols = 0;
    int a[10][10]{};
    std::cin >> rows >> cols;
    for (int i = 0; i < rows; ++i)
        for (int j = 0; j < cols; ++j)
            std::cin >> a[i][j];

    for (int j = 0; j < cols; ++j) {
        for (int i = 0; i < rows; ++i) {
            if (i > 0) std::cout << ' ';
            std::cout << a[i][j];
        }
        std::cout << '\n';
    }
}

