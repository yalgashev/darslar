#include <iostream>
#include <utility>
#include <vector>

int selectionSort(std::vector<int>& a) {
    int comparisons = 0;
    int n = static_cast<int>(a.size());
    for (int i = 0; i + 1 < n; ++i) {
        int best = i;
        for (int j = i + 1; j < n; ++j) {
            ++comparisons;
            if (a[j] < a[best]) best = j;
        }
        if (best != i) std::swap(a[i], a[best]);
    }
    return comparisons;
}

int insertionSort(std::vector<int>& a) {
    int comparisons = 0;
    for (int i = 1; i < static_cast<int>(a.size()); ++i) {
        int value = a[i];
        int j = i;
        while (j > 0) {
            ++comparisons;
            if (a[j - 1] <= value) break;
            a[j] = a[j - 1];
            --j;
        }
        a[j] = value;
    }
    return comparisons;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> first(n);
    for (int& value : first) std::cin >> value;
    std::vector<int> second = first;
    int selectCount = selectionSort(first);
    int insertCount = insertionSort(second);
    if (first != second) return 1;
    for (int i = 0; i < n; ++i) {
        if (i != 0) std::cout << ' ';
        std::cout << first[i];
    }
    std::cout << '\n' << selectCount << ' ' << insertCount << '\n';
}
